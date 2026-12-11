using System.Text.Json;

namespace GearHubConcurrencyRunner;

/// <summary>
/// The approved fixture allocation: exactly 9 pools x 20 fresh request IDs.
/// </summary>
public static class ManifestValidator
{
    public const int PoolCount = 9;
    public const int PoolSize = 20;
    public const int TotalFixtures = 180;

    public static readonly IReadOnlyDictionary<string, string> PoolExpectedStatus = new Dictionary<string, string>
    {
        ["A_Reject"] = "Pending",
        ["A_Approve"] = "Pending",
        ["B_Reject"] = "Pending",
        ["A_Release"] = "Approved",
        ["B_Release"] = "Approved",
        ["A_ReturnRequest"] = "Borrowed",
        ["B_ReturnRequest"] = "Borrowed",
        ["A_ConfirmReturn"] = "Return Requested",
        ["B_ConfirmReturn"] = "Return Requested",
    };

    /// <summary>Parsed manifest: pool name -> ordered list of 20 request IDs.</summary>
    public sealed record Manifest(IReadOnlyDictionary<string, string[]> Pools, string Database, DateTime CreatedAt);

    /// <summary>
    /// Loads and validates the fixture manifest JSON. Fails hard on any violation.
    /// Every DB read is a SELECT (no fixture consumption).
    /// The ledger is consulted so that fixtures already consumed, in-progress,
    /// or incomplete (they may have transitioned) skip the original-status
    /// check; existence is still verified for every ID, and every UNUSED
    /// fixture must still carry its expected initial status.
    /// </summary>
    public static Manifest LoadAndValidate(string manifestPath, string expectedDatabase, string sqlConn,
        HashSet<string> ledgerTouchedIds)
    {
        if (!File.Exists(manifestPath))
            throw new FileNotFoundException(
                $"Fixture manifest not found: {manifestPath}. " +
                "Export it from the PowerShell session holding $testPlan (see README instructions).");

        using var doc = JsonDocument.Parse(File.ReadAllText(manifestPath));
        var root = doc.RootElement;

        if (!root.TryGetProperty("database", out var dbEl) ||
            dbEl.GetString() != expectedDatabase)
            throw new InvalidDataException(
                $"Manifest database '{dbEl.GetString()}' does not match expected '{expectedDatabase}'.");

        if (!root.TryGetProperty("pools", out var poolsEl) || poolsEl.ValueKind != JsonValueKind.Object)
            throw new InvalidDataException("Manifest is missing the 'pools' object.");

        var pools = new Dictionary<string, string[]>(StringComparer.Ordinal);
        var allIds = new List<string>(TotalFixtures);
        var idSet = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var poolProp in poolsEl.EnumerateObject())
        {
            var name = poolProp.Name;
            if (!PoolExpectedStatus.ContainsKey(name))
                throw new InvalidDataException($"Unknown pool name in manifest: '{name}'.");

            if (poolProp.Value.ValueKind != JsonValueKind.Array)
                throw new InvalidDataException($"Pool '{name}' is not a JSON array.");

            var ids = new List<string>(PoolSize);
            foreach (var idEl in poolProp.Value.EnumerateArray())
            {
                var id = idEl.GetString();
                if (string.IsNullOrWhiteSpace(id))
                    throw new InvalidDataException($"Pool '{name}' contains a null/empty request ID.");
                if (!idSet.Add(id))
                    throw new InvalidDataException($"Duplicate request ID across pools: '{id}'.");
                ids.Add(id);
                allIds.Add(id);
            }

            if (ids.Count != PoolSize)
                throw new InvalidDataException(
                    $"Pool '{name}' has {ids.Count} IDs; expected exactly {PoolSize}.");

            pools[name] = ids.ToArray();
        }

        if (pools.Count != PoolCount)
            throw new InvalidDataException($"Manifest has {pools.Count} pools; expected exactly {PoolCount}.");

        if (allIds.Count != TotalFixtures)
            throw new InvalidDataException($"Manifest total is {allIds.Count}; expected exactly {TotalFixtures}.");

        // Cross-check against the live test database: every ID exists; every
        // UNUSED fixture must carry its pool's expected starting status.
        // Ledger-touched fixtures (consumed/in-progress/incomplete) may have
        // transitioned, so only existence is checked for them.
        ValidateAgainstDatabase(pools, sqlConn, ledgerTouchedIds);

        var createdAt = DateTime.UtcNow;
        if (root.TryGetProperty("createdAt", out var ca) && ca.ValueKind == JsonValueKind.String)
            DateTime.TryParse(ca.GetString(), out createdAt);

        return new Manifest(pools, expectedDatabase, createdAt);
    }

    private static void ValidateAgainstDatabase(
        IReadOnlyDictionary<string, string[]> pools, string sqlConn,
        HashSet<string> ledgerTouchedIds)
    {
        var statusById = new Dictionary<string, string>(TotalFixtures, StringComparer.OrdinalIgnoreCase);

        using var conn = new Microsoft.Data.SqlClient.SqlConnection(sqlConn);
        conn.Open();

        foreach (var (poolName, expectedStatus) in PoolExpectedStatus)
        {
            foreach (var chunk in pools[poolName].Chunk(10))
            {
                var ids = string.Join(",", chunk.Select((_, i) => $"@p{i}"));
                using var cmd = conn.CreateCommand();
                cmd.CommandText = $"""
                    SET NOCOUNT ON;
                    SELECT RequestId, Status FROM BorrowingRequests
                    WHERE RequestId IN ({ids});
                    """;
                for (int i = 0; i < chunk.Length; i++)
                    cmd.Parameters.AddWithValue($"@p{i}", chunk[i]);

                using var reader = cmd.ExecuteReader();
                while (reader.Read())
                    statusById[reader.GetString(0)] = reader.GetString(1);
            }
        }

        foreach (var (poolName, expectedStatus) in PoolExpectedStatus)
        {
            foreach (var id in pools[poolName])
            {
                if (!statusById.TryGetValue(id, out var status))
                    throw new InvalidDataException(
                        $"Request '{id}' (pool {poolName}) does not exist in the test database.");

                // Ledger-touched fixtures may have transitioned: skip the
                // original-status check (existence already verified above).
                if (ledgerTouchedIds.Contains(id))
                    continue;

                if (!string.Equals(status, expectedStatus, StringComparison.OrdinalIgnoreCase))
                    throw new InvalidDataException(
                        $"Pool {poolName} fixture '{id}' has status '{status}'; expected '{expectedStatus}'. " +
                        "An unused fixture must still carry its starting status — " +
                        "if it already transitioned, it must be recorded in the ledger.");
            }
        }
    }
}
