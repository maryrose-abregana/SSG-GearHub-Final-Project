using GearHubConcurrencyRunner;

Console.OutputEncoding = System.Text.Encoding.UTF8;

try
{
    using var cts = new CancellationTokenSource();
    Console.CancelKeyPress += (_, e) => { e.Cancel = true; cts.Cancel(); };

    var opts = TestOptions.Parse(args);
    return await RunAsync(opts, cts.Token);
}
catch (ArgumentException ex)
{
    Console.Error.WriteLine($"ARGUMENT ERROR: {ex.Message}");
    return TestOptions.ExitInvalidArgs;
}
catch (UnauthorizedAccessException ex)
{
    Console.Error.WriteLine($"AUTH FAILURE: {ex.Message}");
    return TestOptions.ExitAuthFailure;
}
catch (FileNotFoundException ex)
{
    Console.Error.WriteLine($"FIXTURE/MANIFEST ERROR: {ex.Message}");
    return TestOptions.ExitFixturePool;
}
catch (InvalidOperationException ex) when (ex.Message.Contains("exhausted") || ex.Message.Contains("allocation"))
{
    Console.Error.WriteLine($"FIXTURE POOL EXHAUSTED: {ex.Message}");
    return TestOptions.ExitFixturePool;
}
catch (Exception ex)
{
    Console.Error.WriteLine($"UNRECOVERABLE: {ex.GetType().Name}: {ex.Message}");
    return TestOptions.ExitTransport;
}

static async Task<int> RunAsync(TestOptions opts, CancellationToken ct)
{
    Console.WriteLine($"GearHubConcurrencyRunner — " +
        (opts.ValidateOnly ? "validate-only mode" : $"track {opts.Track}"));
    Console.WriteLine($"API base:  {opts.ApiBase}");
    Console.WriteLine($"Manifest:  {opts.ManifestPath}");
    Console.WriteLine($"Ledger:    {opts.LedgerPath}");
    Console.WriteLine($"Database:  {opts.DatabaseName}");
    Console.WriteLine("Tokens:    " +
        (opts.ValidateOnly
            ? "not required (validation-only; none read)"
            : "loaded from environment (never logged)"));
    Console.WriteLine();

    if (opts.ValidateOnly)
        return await ValidateOnlyAsync(opts);

    // ---- Load ledger FIRST, normalize crashed attempts, then validate the
    //      manifest with ledger awareness so partial runs can resume.
    var ledger = FixtureLedger.Load(opts.LedgerPath);
    var incomplete = ledger.NormalizeCrashedAttempts();
    SummaryReport.PrintIncomplete(incomplete);

    var manifest = ManifestValidator.LoadAndValidate(
        opts.ManifestPath, opts.DatabaseName, opts.SqlConnectionString, ledger.TouchedIds);

    var allResults = new List<object>();

    // ---- Track A
    if (opts.Track is "A" or "ALL")
    {
        if (opts.StaffToken is null && opts.AdminToken is null)
            throw new ArgumentException("Track A requires GEARHUB_STAFF_TOKEN and/or GEARHUB_ADMIN_TOKEN.");
        if (opts.StudentToken is null)
            throw new ArgumentException("Track A requires GEARHUB_STUDENT_TOKEN (return-request races).");

        using var runner = new RaceRunner(opts, ledger);
        foreach (var endpoint in new[] { "approve", "reject", "release", "return-request", "confirm-return" })
        {
            Console.WriteLine($"\n--- Track A: {endpoint} ---");
            var (pool, _, _, _) = RaceRunner.EndpointSpec(endpoint);
            var rounds = await runner.RunEndpointAsync(endpoint, manifest.Pools[pool], 20, ct);
            SummaryReport.PrintTrackA(endpoint, rounds);
            allResults.Add(new { track = "A", endpoint, rounds });
        }
    }

    // ---- Track B
    if (opts.Track is "B" or "ALL")
    {
        using var injector = new ConflictInjector(opts, ledger);

        foreach (var endpoint in new[] { "reject", "release", "return-request", "confirm-return" })
        {
            Console.WriteLine($"\n--- Track B: {endpoint} ---");
            var (pool, _, _, _, _) = ConflictInjector.Spec(endpoint);
            var attempts = await injector.RunEndpointAsync(
                endpoint, manifest.Pools[pool], variant: null, ct);
            SummaryReport.PrintTrackB(endpoint, "BorrowingRequests", attempts);
            allResults.Add(new { track = "B", endpoint, rowTarget = "BorrowingRequests", attempts });
        }

        // ConfirmReturn equipment-row variant (uses the same B_ConfirmReturn pool;
        // the validator enforces 20 per pool across both variants combined).
        Console.WriteLine("\n--- Track B: confirm-return [Equipment row variant] ---");
        {
            var (pool, _, _, _, _) = ConflictInjector.Spec("confirm-return");
            // The equipment variant competes for the same pool; run only if fixtures remain.
            var attempts = await injector.RunEndpointAsync(
                "confirm-return", manifest.Pools[pool], variant: "equipment", ct);
            SummaryReport.PrintTrackB("confirm-return", "Equipment", attempts);
            allResults.Add(new { track = "B", endpoint = "confirm-return", rowTarget = "Equipment", attempts });
        }
    }

    // ---- H1
    if (opts.Track is "H1" or "ALL")
    {
        Console.WriteLine("\n--- H1: generic EF Core mechanism ---");
        var sacrificePath = Path.Combine(
            Path.GetDirectoryName(opts.ManifestPath)!, "h1-sacrifice.json");
        var sacrifice = EfHarness.LoadSacrifice(sacrificePath);
        var result = await EfHarness.RunAsync(sacrifice, opts.SqlConnectionString);
        SummaryReport.PrintH1(result);
        allResults.Add(new { track = "H1", result });
    }

    // ---- Final ledger report
    var consumed = ledger.Entries;
    Console.WriteLine($"\n=== Ledger: {consumed.Count(e => e.State == "consumed")} consumed, " +
        $"{consumed.Count(e => e.State == "incomplete")} incomplete ===");

    SummaryReport.WriteJson(
        Path.Combine(Path.GetDirectoryName(opts.LedgerPath)!, $"results-{DateTime.UtcNow:yyyyMMdd-HHmmss}.json"),
        new { generatedAtUtc = DateTime.UtcNow, track = opts.Track, results = allResults, ledger = consumed });

    return TestOptions.ExitOk;
}

/// <summary>
/// Validation-only mode: verify the manifest and ledger against the isolated
/// test database with strictly read-only SELECTs. No tests, no tokens, and no
/// file writes of any kind (no NormalizeCrashedAttempts, no consumed.json
/// mutation, no results file). Returns before any runner is constructed.
/// </summary>
static async Task<int> ValidateOnlyAsync(TestOptions opts)
{
    // Load the ledger WITHOUT normalizing crashed attempts — validation-only
    // mode must not modify consumed.json.
    var ledger = FixtureLedger.Load(opts.LedgerPath);
    var touched = ledger.TouchedIds;

    Console.WriteLine($"Ledger:    {(File.Exists(opts.LedgerPath)
        ? $"{touched.Count} fixture(s) previously touched" : "no ledger file (fresh start)")}");
    Console.WriteLine();

    // Throws on any violation: database identity, pool names/counts, per-pool
    // limits, total count, duplicate IDs, existence of all 180 IDs, and
    // expected starting status for every untouched fixture.
    var manifest = await System.Threading.Tasks.Task.Run(() =>
        ManifestValidator.LoadAndValidate(
            opts.ManifestPath, opts.DatabaseName, opts.SqlConnectionString, touched));

    Console.WriteLine("Validation summary");
    Console.WriteLine($"  Manifest database:      {manifest.Database} (matches target)");
    Console.WriteLine($"  Pools:                  {manifest.Pools.Count} " +
        "(A: Reject, Approve, Release, ReturnRequest, ConfirmReturn; B: same minus Approve)");
    Console.WriteLine($"  Total fixture IDs:      {manifest.Pools.Values.Sum(p => p.Length)} (180 unique)");
    foreach (var (pool, expected) in ManifestValidator.PoolExpectedStatus)
    {
        var total = manifest.Pools[pool].Length;
        var touchedInPool = manifest.Pools[pool].Count(touched.Contains);
        Console.WriteLine($"  {pool,-18} {total} IDs | expected '{expected}' | " +
            $"{touchedInPool} ledger-touched (status check skipped), {total - touchedInPool} strict");
    }

    Console.WriteLine();
    Console.WriteLine("VALIDATION PASSED — manifest, ledger, and database are consistent.");
    Console.WriteLine("No tests were run and no files were modified.");
    return TestOptions.ExitOk;
}
