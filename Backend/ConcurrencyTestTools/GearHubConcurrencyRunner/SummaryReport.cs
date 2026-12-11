using System.Text.Json;

namespace GearHubConcurrencyRunner;

/// <summary>
/// Console + JSON summary. Never includes tokens, passwords, or credentials.
/// </summary>
public static class SummaryReport
{
    public sealed record TrackSummary(
        string Track,
        string Endpoint,
        int Attempts,
        int Ok200, int Guard400, int Conflict409, int Server500, int Transport, int Other,
        int Target, bool TargetAchieved,
        int IncompleteAttempts,
        List<RoundResult>? TrackARounds,
        List<ConflictInjector.BAttemptResult>? TrackBAttempts);

    public static void PrintTrackA(string endpoint, List<RoundResult> rounds)
    {
        var byOutcome = rounds.SelectMany(r => new[] { r.Caller1, r.Caller2 })
            .GroupBy(c => c.Outcome)
            .ToDictionary(g => g.Key, g => g.Count());

        int Get(OutcomeType t) => byOutcome.TryGetValue(t, out var v) ? v : 0;

        Console.WriteLine();
        Console.WriteLine($"=== Track A: {endpoint} — {rounds.Count} rounds ===");
        Console.WriteLine($"  200: {Get(OutcomeType.Ok200)}  400: {Get(OutcomeType.Guard400)}  " +
            $"409: {Get(OutcomeType.Conflict409)}  500: {Get(OutcomeType.ServerError500)}  " +
            $"transport: {Get(OutcomeType.TransportFailure)}  other: {Get(OutcomeType.Other)}");

        var double200 = rounds.Count(r =>
            r.Caller1.Outcome == OutcomeType.Ok200 && r.Caller2.Outcome == OutcomeType.Ok200);
        Console.WriteLine(double200 > 0
            ? $"  !! {double200} rounds had BOTH calls return 200 — potential double-apply; investigate."
            : "  No double-200 rounds (no double-apply observed).");
    }

    public static void PrintTrackB(string endpoint, string rowTarget, List<ConflictInjector.BAttemptResult> attempts)
    {
        var byOutcome = attempts.GroupBy(a => a.HttpOutcome.Outcome)
            .ToDictionary(g => g.Key, g => g.Count());
        int Get(OutcomeType t) => byOutcome.TryGetValue(t, out var v) ? v : 0;

        var conflicts = Get(OutcomeType.Conflict409);
        var target = ConflictInjector.ConflictTarget;
        Console.WriteLine();
        Console.WriteLine($"=== Track B: {endpoint} [{rowTarget}] — {attempts.Count} attempts ===");
        Console.WriteLine($"  200: {Get(OutcomeType.Ok200)}  400: {Get(OutcomeType.Guard400)}  " +
            $"409: {Get(OutcomeType.Conflict409)}  500: {Get(OutcomeType.ServerError500)}  " +
            $"transport: {Get(OutcomeType.TransportFailure)}");
        Console.WriteLine($"  409 target: {conflicts}/{target} — " +
            (conflicts >= target ? "ACHIEVED" : "NOT ACHIEVED (recorded as observed; the loop is probabilistic by design)"));
        if (attempts.Any(a => a.WallClockBreached))
            Console.WriteLine("  !! wall-clock guard breached on at least one attempt.");
    }

    public static void PrintH1(EfHarness.H1Result r)
    {
        Console.WriteLine();
        Console.WriteLine("=== H1: Generic EF Core RowVersion conflict + rollback mechanism ===");
        Console.WriteLine("  (This tests the EF mechanism only; it does NOT exercise the Approve endpoint handler.)");
        Console.WriteLine($"  DbUpdateConcurrencyException thrown: {r.ConcurrencyExceptionThrown}");
        Console.WriteLine($"  Explicit RollbackAsync called:      {r.RollbackExplicit}");
        Console.WriteLine($"  Stock unchanged after rollback:     {r.StockUnchanged}");
        Console.WriteLine($"  Staged notification absent:          {r.NotificationAbsent}");
        Console.WriteLine($"  Request status unchanged:            {r.RequestUnchanged}");
        if (r.Error is not null)
            Console.WriteLine($"  Error: {r.Error}");
        Console.WriteLine(r.ConcurrencyExceptionThrown && r.RollbackExplicit &&
            r.StockUnchanged && r.NotificationAbsent && r.RequestUnchanged
            ? "  H1: PASS — mechanism verified."
            : "  H1: FAIL — mechanism did not behave as expected.");
    }

    public static void PrintIncomplete(List<FixtureLedger.LedgerEntry> incomplete)
    {
        if (incomplete.Count == 0) return;
        Console.WriteLine();
        Console.WriteLine($"=== {incomplete.Count} previously interrupted attempts (marked incomplete, NOT re-run) ===");
        foreach (var e in incomplete)
            Console.WriteLine($"  {e.Track}/{e.Endpoint} pool {e.Pool} fixture {e.RequestId} (marked {e.MarkedAtUtc:u})");
    }

    public static void WriteJson(string path, object report)
    {
        var dir = Path.GetDirectoryName(path);
        if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
        File.WriteAllText(path, JsonSerializer.Serialize(report, new JsonSerializerOptions { WriteIndented = true }));
        Console.WriteLine($"\nFull JSON report: {path}");
    }
}
