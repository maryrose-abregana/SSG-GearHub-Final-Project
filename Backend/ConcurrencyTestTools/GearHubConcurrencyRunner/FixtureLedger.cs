using System.Text.Json;
using System.Text.Json.Serialization;

namespace GearHubConcurrencyRunner;

/// <summary>
/// Write-ahead consumption ledger. A fixture is persisted as "in-progress"
/// BEFORE any HTTP or SQL test activity is dispatched, and finalized as
/// "consumed" after the attempt. After a crash, "in-progress" entries are
/// reported as incomplete and never re-dispatched.
/// </summary>
public sealed class FixtureLedger
{
    public sealed record LedgerEntry(
        string Pool,
        string RequestId,
        string State,          // "in-progress" | "consumed" | "incomplete"
        string Track,          // "A" | "B"
        string Endpoint,
        DateTime MarkedAtUtc,
        DateTime? CompletedAtUtc);

    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        WriteIndented = true,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    private readonly string _path;
    private readonly object _sync = new();
    private List<LedgerEntry> _entries;

    private FixtureLedger(string path, List<LedgerEntry> entries)
    {
        _path = path;
        _entries = entries;
    }

    public static FixtureLedger Load(string path)
    {
        if (!File.Exists(path))
            return new FixtureLedger(path, new List<LedgerEntry>());

        var entries = JsonSerializer.Deserialize<List<LedgerEntry>>(File.ReadAllText(path)) ?? new();
        return new FixtureLedger(path, entries);
    }

    public IReadOnlyList<LedgerEntry> Entries
    {
        get { lock (_sync) return _entries.ToList(); }
    }

    public int CountConsumedOrTouched(string pool)
    {
        lock (_sync) return _entries.Count(e =>
            e.Pool == pool && e.State is "consumed" or "in-progress" or "incomplete");
    }

    /// <summary>All request IDs the ledger has ever touched (any state).</summary>
    public HashSet<string> TouchedIds
    {
        get
        {
            lock (_sync) return _entries
                .Select(e => e.RequestId)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
        }
    }

    /// <summary>
    /// Select the next unused fixture for a pool, enforcing the approved cap of 20.
    /// Returns null when the allocation is exhausted.
    /// </summary>
    public string? NextUnused(string pool, string[] poolIds)
    {
        lock (_sync)
        {
            var touched = _entries
                .Where(e => e.Pool == pool)
                .Select(e => e.RequestId)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            foreach (var id in poolIds)
            {
                if (!touched.Contains(id))
                {
                    if (touched.Count >= 20)
                        return null; // cap reached
                    return id;
                }
            }
            return null; // all 20 used
        }
    }

    /// <summary>
    /// WRITE-AHEAD: persist the fixture as in-progress before any test activity.
    /// Flushes to disk before returning.
    /// </summary>
    public void MarkInProgress(string pool, string requestId, string track, string endpoint)
    {
        lock (_sync)
        {
            if (_entries.Any(e => e.RequestId.Equals(requestId, StringComparison.OrdinalIgnoreCase)))
                throw new InvalidOperationException(
                    $"Refusing to dispatch fixture '{requestId}': already present in the ledger. " +
                    "Fixtures are never reused.");

            _entries.Add(new LedgerEntry(pool, requestId, "in-progress", track, endpoint, DateTime.UtcNow, null));
            FlushNoLock();
        }
    }

    public void MarkConsumed(string requestId)
    {
        lock (_sync)
        {
            var e = _entries.Single(x => x.RequestId.Equals(requestId, StringComparison.OrdinalIgnoreCase));
            _entries.Remove(e);
            _entries.Add(e with { State = "consumed", CompletedAtUtc = DateTime.UtcNow });
            FlushNoLock();
        }
    }

    /// <summary>
    /// Called at startup: converts any 'in-progress' entries left by a crash
    /// into 'incomplete' (reported, never re-dispatched).
    /// </summary>
    public List<LedgerEntry> NormalizeCrashedAttempts()
    {
        lock (_sync)
        {
            var crashed = _entries.Where(e => e.State == "in-progress").ToList();
            foreach (var e in crashed)
            {
                _entries.Remove(e);
                _entries.Add(e with { State = "incomplete" });
            }
            if (crashed.Count > 0) FlushNoLock();
            return crashed;
        }
    }

    private void FlushNoLock()
    {
        var dir = Path.GetDirectoryName(_path);
        if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
        File.WriteAllText(_path, JsonSerializer.Serialize(_entries, JsonOpts));
    }
}
