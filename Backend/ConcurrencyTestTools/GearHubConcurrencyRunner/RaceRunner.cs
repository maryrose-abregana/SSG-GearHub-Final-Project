using System.Diagnostics;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace GearHubConcurrencyRunner;

/// <summary>
/// Track A: 20 rounds per endpoint, two genuinely simultaneous HTTP requests
/// against the same fresh fixture, released together via a
/// TaskCompletionSource start barrier. Each dispatch task signals a
/// "ready" TaskCompletionSource once parked, and only then is the shared
/// start barrier released — a true simultaneous-start guarantee.
/// </summary>
public sealed class RaceRunner : IDisposable
{
    private readonly HttpClient _staffClientA;
    private readonly HttpClient _staffClientB;
    private readonly HttpClient _studentClient;
    private readonly TestOptions _opts;
    private readonly FixtureLedger _ledger;

    public RaceRunner(TestOptions opts, FixtureLedger ledger)
    {
        _opts = opts;
        _ledger = ledger;

        var staff = opts.StaffToken ?? opts.AdminToken
            ?? throw new InvalidOperationException(
                "Neither GEARHUB_STAFF_TOKEN nor GEARHUB_ADMIN_TOKEN is set. Cannot run staff endpoints.");
        var admin = opts.AdminToken ?? opts.StaffToken!;

        _staffClientA = BuildClient(staff,   opts.ApiBase);
        _staffClientB = BuildClient(admin,   opts.ApiBase);

        var student = opts.StudentToken
            ?? throw new InvalidOperationException("GEARHUB_STUDENT_TOKEN is not set. Cannot run return-request.");
        _studentClient = BuildClient(student, opts.ApiBase);
    }

    private static HttpClient BuildClient(string token, Uri baseAddress)
    {
        var c = new HttpClient { BaseAddress = baseAddress, Timeout = TimeSpan.FromSeconds(60) };
        c.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return c;
    }

    /// <summary>Endpoint metadata: pool name, route suffix, JSON body or null, token class.</summary>
    public static (string Pool, string Route, string? Body, bool StudentToken) EndpointSpec(string endpoint) =>
        endpoint switch
        {
            "reject" => ("A_Reject", "reject",
                JsonSerializer.Serialize(new { rejectionReason = "Concurrency Track A test rejection" }), false),
            "approve" => ("A_Approve", "approve", null, false),
            "release" => ("A_Release", "release", null, false),
            "return-request" => ("A_ReturnRequest", "return-request", null, true),
            "confirm-return" => ("A_ConfirmReturn", "confirm-return",
                JsonSerializer.Serialize(new { returnCondition = "Good - concurrency test", inspectionNotes = "Track A confirm-return race" }), false),
            _ => throw new ArgumentException($"Unknown Track A endpoint '{endpoint}'.")
        };

    public async Task<List<RoundResult>> RunEndpointAsync(
        string endpoint, string[] poolIds, int rounds, CancellationToken ct)
    {
        var (pool, route, body, isStudent) = EndpointSpec(endpoint);
        var clientA = isStudent ? _studentClient : _staffClientA;
        var clientB = isStudent ? _studentClient : _staffClientB;
        var results = new List<RoundResult>(rounds);

        for (int round = 1; round <= rounds; round++)
        {
            var fixtureId = _ledger.NextUnused(pool, poolIds);
            if (fixtureId is null)
            {
                Console.WriteLine(
                    $"  [{endpoint}] pool exhausted after {results.Count}/{rounds} rounds " +
                    "(one or more fixtures are incomplete from a previous run). " +
                    "Stopping this endpoint; proceeding to the next.");
                break;
            }

            // WRITE-AHEAD: persist before any HTTP dispatch.
            _ledger.MarkInProgress(pool, fixtureId, "A", endpoint);

            var url = $"/api/borrowing-requests/{fixtureId}/{route}";

            var gate = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
            var readyA = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
            var readyB = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);

            var taskA = DispatchAsync(clientA, url, body, gate, readyA, "Caller1", round, endpoint, fixtureId, ct);
            var taskB = DispatchAsync(clientB, url, body, gate, readyB, "Caller2", round, endpoint, fixtureId, ct);

            // Wait until both dispatchers are parked on the gate.
            await Task.WhenAll(readyA.Task, readyB.Task).ConfigureAwait(false);

            // Release both together.
            gate.TrySetResult(true);

            var a = await taskA.ConfigureAwait(false);
            var b = await taskB.ConfigureAwait(false);

            // Dual auth failure -> abort hard.
            if (a.Outcome == OutcomeType.Auth401Or403 && b.Outcome == OutcomeType.Auth401Or403)
                throw new UnauthorizedAccessException(
                    $"Both callers got 401/403 on {endpoint} round {round}. Aborting: authentication failure.");

            _ledger.MarkConsumed(fixtureId);
            results.Add(new RoundResult(endpoint, fixtureId, a, b, null));

            Console.WriteLine($"  [{endpoint}] round {round}/{rounds} fixture {fixtureId[..8]}… " +
                $"→ {a.Outcome} / {b.Outcome}");
        }

        return results;
    }

    private static async Task<CallResult> DispatchAsync(
        HttpClient client, string url, string? body,
        TaskCompletionSource<bool> gate, TaskCompletionSource<bool> ready,
        string caller, int attempt, string endpoint, string fixtureId, CancellationToken ct)
    {
        // Prepare everything, then park on the gate.
        using var req = new HttpRequestMessage(HttpMethod.Patch, url);
        if (body is not null)
            req.Content = new StringContent(body, Encoding.UTF8, "application/json");

        ready.TrySetResult(true);
        await gate.Task.WaitAsync(ct).ConfigureAwait(false);

        var requestSw = Stopwatch.StartNew();
        try
        {
            using var response = await client.SendAsync(req, ct).ConfigureAwait(false);
            var text = await response.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
            var preview = text.Length > 300 ? text[..300] + "…" : text;

            return new CallResult(endpoint, fixtureId, attempt, caller,
                OutcomeClassifier.Classify((int)response.StatusCode, null),
                (int)response.StatusCode, preview, requestSw.ElapsedMilliseconds);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or TimeoutException)
        {
            return new CallResult(endpoint, fixtureId, attempt, caller,
                OutcomeType.TransportFailure, null,
                $"transport: {ex.GetType().Name}", requestSw.ElapsedMilliseconds);
        }
    }

    public void Dispose()
    {
        _staffClientA.Dispose();
        _staffClientB.Dispose();
        _studentClient.Dispose();
    }
}
