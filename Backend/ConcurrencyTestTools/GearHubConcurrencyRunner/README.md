# GearHubConcurrencyRunner

Standalone .NET 8 console harness for SSG GearHub concurrency testing.
Run only against the isolated test API (`http://localhost:5179`) and the
isolated test database (`SSGearHubDb_ConcurrencyTest`).

## 1. Export the fixture manifest (PowerShell, in the session holding `$testPlan`)

The manifest preserves the EXACT approved allocation: 9 pools × 20 request
IDs = 180. It contains only request IDs and pool names — no credentials.

```powershell
# Run this in the PowerShell session that holds $testPlan.
$manifest = [ordered]@{
    createdAt = (Get-Date).ToUniversalTime().ToString('o')
    database  = 'SSGearHubDb_ConcurrencyTest'
    pools     = @{
        A_Reject         = @($testPlan.A_Reject    | ForEach-Object { $_.RequestId })
        A_Approve        = @($testPlan.A_Approve   | ForEach-Object { $_.RequestId })
        A_Release        = @($testPlan.A_Release   | ForEach-Object { $_.RequestId })
        A_ReturnRequest  = @($testPlan.A_ReturnRequest | ForEach-Object { $_.RequestId })
        A_ConfirmReturn  = @($testPlan.A_ConfirmReturn | ForEach-Object { $_.RequestId })
        B_Reject         = @($testPlan.B_Reject    | ForEach-Object { $_.RequestId })
        B_Release        = @($testPlan.B_Release   | ForEach-Object { $_.RequestId })
        B_ReturnRequest  = @($testPlan.B_ReturnRequest | ForEach-Object { $_.RequestId })
        B_ConfirmReturn  = @($testPlan.B_ConfirmReturn | ForEach-Object { $_.RequestId })
    }
}
$manifest | ConvertTo-Json -Depth 4 |
    Set-Content -Encoding UTF8 'D:\Projects\SSG-GearHub-Final-Project\Backend\ConcurrencyTestTools\fixture-manifest.json'
```

If your `$testPlan` stores request IDs as plain strings (not objects), drop
the `| ForEach-Object { $_.RequestId }` part and use `@($testPlan.A_Reject)`
directly.

## 2. H1 sacrificial fixture (created by the operator, NOT by the harness)

H1 needs ONE request outside the 180-fixture manifest. Create it manually:

1. As the test student, POST one borrowing request for `EQ-TEST-01`
   (quantity 1) against `http://localhost:5179`.
2. Capture its `requestId` and the test student's `userId`.
3. Write `Backend\ConcurrencyTestTools\h1-sacrifice.json`:

```json
{
  "requestId": "<the sacrificial request id>",
  "equipmentId": "EQ-TEST-01",
  "studentUserId": "<test student's userId GUID>",
  "database": "SSGearHubDb_ConcurrencyTest"
}
```

The harness will verify this request still has `Status = "Pending"` and that
its staged changes (stock decrement, notification insert, status change)
never persist after the rollback — verified through a fresh third context.

## 3. Environment

```powershell
$env:GEARHUB_STAFF_TOKEN   = '<SSGStaff JWT>'   # never echo these
$env:GEARHUB_ADMIN_TOKEN   = '<Admin JWT>'
$env:GEARHUB_STUDENT_TOKEN = '<Student JWT>'
$env:GEARHUB_TEST_DB       = 'Server=LAPTOP-SAUKA09G\SQLEXPRESS;Database=SSGearHubDb_ConcurrencyTest;Trusted_Connection=True;TrustServerCertificate=True;'
```

## 4. Run

```powershell
cd Backend\ConcurrencyTestTools\GearHubConcurrencyRunner
dotnet build
dotnet run -- --track A     # Track A races
dotnet run -- --track B     # Track B conflict injection
dotnet run -- --track H1    # generic EF mechanism test
dotnet run -- --track ALL
```

Optional arguments: `--api <url>`, `--manifest <path>`, `--ledger <path>`,
`--db-conn <connection>` (or env), `--database <name>`.

## 5. Safety properties

- **Write-ahead consumption:** every fixture is persisted to
  `consumed.json` as `in-progress` BEFORE any HTTP/SQL dispatch, and
  finalized to `consumed` afterward. A crash leaves it `incomplete` —
  reported, never re-run, never replaced.
- **Allocation cap:** each pool is limited to 20 fixtures; the harness
  aborts (exit 3) rather than exceeding it.
- **Database guard:** the SQL connection string must contain
  `SSGearHubDb_ConcurrencyTest` or the harness refuses to run. The API
  base must be localhost.
- **Token handling:** read from environment only; never printed, logged,
  or written to any file.
- **No guarantees on 409 counts:** Track B's bump loop is probabilistic;
  the ≤10-conflict target is recorded as achieved or not achieved.

## 6. Exit codes

| Code | Meaning |
|---|---|
| 0 | Run completed, outcomes recorded |
| 2 | Authentication failure (dual 401/403) |
| 3 | Fixture pool exhausted / manifest invalid |
| 4 | Argument or environment validation failure |
| 5 | Transport / unrecoverable error |
| 6 | Wall-clock guard breach (Track B) |
