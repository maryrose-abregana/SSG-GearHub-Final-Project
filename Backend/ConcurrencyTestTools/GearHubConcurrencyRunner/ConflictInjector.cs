using System.Data;
using System.Diagnostics;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace GearHubConcurrencyRunner;

/// <summary>
/// Track B: bounded, probabilistic rowversion-bump conflict injection for the
/// four non-transactional endpoints (Reject, Release, ReturnRequest,
/// ConfirmReturn). Bump loop: 400 iterations x 5 ms delay, LOCK_TIMEOUT 2000,
/// 60-second wall-clock guard, strictly sequential attempts.
/// The 10x HTTP 409 target is a goal, never a guarantee.
/// </summary>
public sealed class ConflictInjector : IDisposable
{
    public const int MaxIterations = 400;
    public const int LoopDelayMs = 5;
    public const int SqlLockTimeoutMs = 2000;
    public static readonly TimeSpan WallClockGuard = TimeSpan.FromSeconds(60);
    public const int MaxAttemptsPerEndpoint = 20;
    public const int ConflictTarget = 10;

    private readonly HttpClient _staffClient;
    private readonly HttpClient _studentClient;
    private readonly TestOptions _opts;
    private readonly FixtureLedger _ledger;
    private readonly string _validatedSqlConn;

    public ConflictInjector(TestOptions opts, FixtureLedger ledger)
    {
        _opts = opts;
        _ledger = ledger;
        // Use the ALREADY VALIDATED connection string (TestOptions enforces
        // it references SSGGearHubDb_ConcurrencyTest). Never re-read the env.
        _validatedSqlConn = opts.SqlConnectionString;

        var staff = opts.StaffToken ?? opts.AdminToken
            ?? throw new InvalidOperationException("Staff/Admin token missing for Track B.");

        _staffClient = new HttpClient { BaseAddress = opts.ApiBase, Timeout = WallClockGuard };
        _staffClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", staff);

        var student = opts.StudentToken
            ?? throw new InvalidOperationException("Student token missing for Track B return-request.");
        _studentClient = new HttpClient { BaseAddress = opts.ApiBase, Timeout = WallClockGuard };
        _studentClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", student);
    }

    public sealed record BAttemptResult(
        string Endpoint, string FixtureId, int Attempt, string RowTarget,
        CallResult HttpOutcome, int BumpIterationsExecuted, bool WallClockBreached);

    /// <summary>Endpoint metadata for Track B pools.</summary>
    public static (string Pool, string Route, string? Body, bool StudentToken, bool HasEquipmentVariant)
        Spec(string endpoint) => endpoint switch
        {
            "reject" => ("B_Reject", "reject",
                JsonSerializer.Serialize(new { rejectionReason = "Concurrency Track B conflict injection" }), false, false),
            "release" => ("B_Release", "release", null, false, false),
            "return-request" => ("B_ReturnRequest", "return-request", null, true, false),
            "confirm-return" => ("B_ConfirmReturn", "confirm-return",
                JsonSerializer.Serialize(new { returnCondition = "Good - Track B", inspectionNotes = "Conflict injection variant" }), false, true),
            _ => throw new ArgumentException($"Unknown Track B endpoint '{endpoint}'.")
        };

    public async Task<List<BAttemptResult>> RunEndpointAsync(
        string endpoint, string[] poolIds, string? variant /* null or "equipment" for ConfirmReturn */,
        CancellationToken ct)
    {
        var (pool, route, body, isStudent, hasEquipVariant) = Spec(endpoint);
        var client = isStudent ? _studentClient : _staffClient;
        var rowTarget = variant == "equipment" ? "Equipment" : "BorrowingRequests";

        var outcomes = new List<BAttemptResult>();
        int conflicts = 0;

        for (int attempt = 1; attempt <= MaxAttemptsPerEndpoint && conflicts < ConflictTarget; attempt++)
        {
            var fixtureId = _ledger.NextUnused(pool, poolIds)
                ?? throw new InvalidOperationException(
                    $"Pool {pool} exhausted before attempt {attempt}/{MaxAttemptsPerEndpoint}. " +
                    "Approved allocation must not be exceeded.");

            // WRITE-AHEAD.
            _ledger.MarkInProgress(pool, fixtureId, "B", endpoint);

            using var attemptCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
            attemptCts.CancelAfter(WallClockGuard);

            var url = $"/api/borrowing-requests/{fixtureId}/{route}";

            var bumpTask = Task.Run(() => RunBumpLoopAsync(
                rowTarget, fixtureId, _validatedSqlConn, attemptCts.Token), attemptCts.Token);

            var httpTask = Task.Run(async () =>
            {
                using var req = new HttpRequestMessage(HttpMethod.Patch, url);
                if (body is not null)
                    req.Content = new StringContent(body, Encoding.UTF8, "application/json");
                var sw = Stopwatch.StartNew();
                try
                {
                    using var response = await client.SendAsync(req, attemptCts.Token).ConfigureAwait(false);
                    var text = await response.Content.ReadAsStringAsync(attemptCts.Token).ConfigureAwait(false);
                    var preview = text.Length > 300 ? text[..300] + "…" : text;
                    return new CallResult(endpoint, fixtureId, attempt, "Single",
                        OutcomeClassifier.Classify((int)response.StatusCode, null),
                        (int)response.StatusCode, preview, sw.ElapsedMilliseconds);
                }
                catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or TimeoutException)
                {
                    return new CallResult(endpoint, fixtureId, attempt, "Single",
                        OutcomeType.TransportFailure, null,
                        $"transport: {ex.GetType().Name}", sw.ElapsedMilliseconds);
                }
            }, attemptCts.Token);

            int iterations = 0;
            bool wallClockBreached = false;
            try
            {
                await Task.WhenAll(bumpTask, httpTask).WaitAsync(attemptCts.Token).ConfigureAwait(false);
                iterations = bumpTask.Status == TaskStatus.RanToCompletion ? bumpTask.Result : 0;
            }
            catch (OperationCanceledException) when (!ct.IsCancellationRequested)
            {
                wallClockBreached = true;
            }
            finally
            {
                attemptCts.Cancel();
                try { iterations = await bumpTask.ConfigureAwait(false); } catch { /* cancelled */ }
            }

            var httpOutcome = httpTask.Status == TaskStatus.RanToCompletion
                ? await httpTask.ConfigureAwait(false)
                : new CallResult(endpoint, fixtureId, attempt, "Single",
                    OutcomeType.TransportFailure, null, "attempt cancelled (wall-clock guard)", -1);

            if (httpOutcome.Outcome == OutcomeType.Auth401Or403)
                throw new UnauthorizedAccessException(
                    $"Authentication failure on {endpoint} attempt {attempt}. Aborting.");

            _ledger.MarkConsumed(fixtureId);
            if (httpOutcome.Outcome == OutcomeType.Conflict409) conflicts++;

            outcomes.Add(new BAttemptResult(endpoint, fixtureId, attempt, rowTarget,
                httpOutcome, iterations, wallClockBreached));

            Console.WriteLine($"  [{endpoint}/{rowTarget}] attempt {attempt}/{MaxAttemptsPerEndpoint} " +
                $"fixture {fixtureId[..8]}… → {httpOutcome.Outcome} " +
                $"(bumps: {iterations}{(wallClockBreached ? ", WALL-CLOCK BREACH" : "")})");
        }

        return outcomes;
    }

    /// <summary>
    /// Bounded bump loop. Returns the number of iterations actually executed.
    /// Session options: NOCOUNT ON, LOCK_TIMEOUT 2000, XACT_ABORT ON.
    /// </summary>
    private static async Task<int> RunBumpLoopAsync(
        string table, string fixtureId, string validatedSqlConn, CancellationToken ct)
    {
        int executed = 0;
        await using var conn = new Microsoft.Data.SqlClient.SqlConnection(
            validatedSqlConn);
        await conn.OpenAsync(ct).ConfigureAwait(false);

        await using (var setup = conn.CreateCommand())
        {
            setup.CommandText = "SET NOCOUNT ON; SET LOCK_TIMEOUT 2000; SET XACT_ABORT ON;";
            await setup.ExecuteNonQueryAsync(ct).ConfigureAwait(false);
        }

        var sql = table == "Equipment"
            ? "UPDATE Equipment SET UpdatedAt = UpdatedAt WHERE EquipmentId = @id"
            : "UPDATE BorrowingRequests SET UpdatedAt = UpdatedAt WHERE RequestId = @id";

        for (int i = 0; i < MaxIterations; i++)
        {
            if (ct.IsCancellationRequested) break;
            try
            {
                await using var cmd = conn.CreateCommand();
                cmd.CommandText = sql + "; SELECT 0;";
                cmd.Parameters.AddWithValue("@id", fixtureId);
                await cmd.ExecuteNonQueryAsync(ct).ConfigureAwait(false);
                executed++;
            }
            catch (Exception ex) when (ex is Microsoft.Data.SqlClient.SqlException or TimeoutException)
            {
                // Lock timeout or error: the loop is bounded; record and stop this attempt.
                break;
            }
            try { await Task.Delay(LoopDelayMs, ct).ConfigureAwait(false); }
            catch (OperationCanceledException) { break; }
        }

        return executed;
    }

    public void Dispose()
    {
        _staffClient.Dispose();
        _studentClient.Dispose();
    }
}
