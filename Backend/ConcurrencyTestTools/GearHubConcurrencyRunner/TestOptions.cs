namespace GearHubConcurrencyRunner;

/// <summary>
/// Parsed command-line options and environment configuration.
/// Tokens are read from environment variables only; never logged or persisted.
/// </summary>
public sealed class TestOptions
{
    public required string Track { get; init; }        // "A", "B", "H1", "ALL", or "" in validate-only mode
    public bool ValidateOnly { get; init; }           // --validate-only: no tests, no file writes
    public required Uri ApiBase { get; init; }         // default http://localhost:5179
    public required string ManifestPath { get; init; }
    public required string LedgerPath { get; init; }
    public required string SqlConnectionString { get; init; }
    public required string DatabaseName { get; init; }

    public string? AdminToken { get; init; }
    public string? StaffToken { get; init; }
    public string? StudentToken { get; init; }

    public const string EnvAdminToken = "GEARHUB_ADMIN_TOKEN";
    public const string EnvStaffToken = "GEARHUB_STAFF_TOKEN";
    public const string EnvStudentToken = "GEARHUB_STUDENT_TOKEN";
    public const string EnvDbConnection = "GEARHUB_TEST_DB";

    // Exit codes
    public const int ExitOk = 0;
    public const int ExitAuthFailure = 2;
    public const int ExitFixturePool = 3;
    public const int ExitInvalidArgs = 4;
    public const int ExitTransport = 5;
    public const int ExitWallClock = 6;

    public static string Usage => """
        GearHubConcurrencyRunner
          --track A|B|H1|ALL          which track(s) to run (required unless --validate-only)
          --validate-only             validate the manifest + ledger only; runs no tests,
                                      requires no tokens, writes no files
          --api <base-url>            (default http://localhost:5179)
          --manifest <path>           (default ..\fixture-manifest.json)
          --ledger <path>             (default ..\consumed.json)
          --db-conn <connection>      or env GEARHUB_TEST_DB (required)
          --database <name>           (default SSGGearHubDb_ConcurrencyTest; must match manifest)
        Environment: GEARHUB_ADMIN_TOKEN, GEARHUB_STAFF_TOKEN, GEARHUB_STUDENT_TOKEN
        """;

    public static TestOptions Parse(string[] args)
    {
        string? track = null;
        bool validateOnly = false;
        string api = "http://localhost:5179";
        string manifest = Path.GetFullPath(
            Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "fixture-manifest.json"));
        string ledger = Path.GetFullPath(
            Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "consumed.json"));
        string? dbConn = Environment.GetEnvironmentVariable(EnvDbConnection);
        string database = "SSGGearHubDb_ConcurrencyTest";

        for (int i = 0; i < args.Length; i++)
        {
            switch (args[i].ToLowerInvariant())
            {
                case "--track" when i + 1 < args.Length:
                    track = args[++i].ToUpperInvariant();
                    if (track is not ("A" or "B" or "H1" or "ALL"))
                        throw new ArgumentException($"Invalid --track '{track}'. Use A, B, H1, or ALL.");
                    break;
                case "--validate-only":
                    validateOnly = true;
                    break;
                case "--api" when i + 1 < args.Length:
                    api = args[++i];
                    break;
                case "--manifest" when i + 1 < args.Length:
                    manifest = Path.GetFullPath(args[++i]);
                    break;
                case "--ledger" when i + 1 < args.Length:
                    ledger = Path.GetFullPath(args[++i]);
                    break;
                case "--db-conn" when i + 1 < args.Length:
                    dbConn = args[++i];
                    break;
                case "--database" when i + 1 < args.Length:
                    database = args[++i];
                    break;
                default:
                    throw new ArgumentException($"Unknown or incomplete argument: '{args[i]}'\n{Usage}");
            }
        }

        if (track is null && !validateOnly)
            throw new ArgumentException($"--track is required (or use --validate-only).\n{Usage}");

        if (track is not null && validateOnly)
            throw new ArgumentException(
                "--validate-only cannot be combined with --track. Validation-only mode runs no tests.");

        if (!Uri.TryCreate(api, UriKind.Absolute, out var apiUri) ||
            (apiUri.Scheme != Uri.UriSchemeHttp && apiUri.Scheme != Uri.UriSchemeHttps))
            throw new ArgumentException($"Invalid --api URL: '{api}'");

        // Safety: the API base must be localhost (isolated test instance only).
        if (apiUri.Host != "localhost" && apiUri.Host != "127.0.0.1")
            throw new ArgumentException(
                $"--api host '{apiUri.Host}' rejected. The harness may only target localhost (test instance).");

        var dbConnection = dbConn;
        if (string.IsNullOrWhiteSpace(dbConnection))
            throw new ArgumentException(
                $"A SQL connection string is required via --db-conn or env {EnvDbConnection}.");

        // Safety: the connection string must reference the isolated test database.
        if (!dbConnection.Contains("SSGGearHubDb_ConcurrencyTest", StringComparison.OrdinalIgnoreCase))
            throw new ArgumentException(
                "The SQL connection string must reference SSGGearHubDb_ConcurrencyTest. " +
                "Refusing to run against any other database.");

        return new TestOptions
        {
            Track = track ?? string.Empty,
            ValidateOnly = validateOnly,
            ApiBase = apiUri,
            ManifestPath = manifest,
            LedgerPath = ledger,
            SqlConnectionString = dbConnection,
            DatabaseName = database,
            // Tokens are never read in validation-only mode.
            AdminToken  = validateOnly ? null : Environment.GetEnvironmentVariable(EnvAdminToken),
            StaffToken  = validateOnly ? null : Environment.GetEnvironmentVariable(EnvStaffToken),
            StudentToken = validateOnly ? null : Environment.GetEnvironmentVariable(EnvStudentToken),
        };
    }
}
