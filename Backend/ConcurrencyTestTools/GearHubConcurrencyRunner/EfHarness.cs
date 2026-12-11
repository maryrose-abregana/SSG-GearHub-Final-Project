using System.Data;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.Models;

namespace GearHubConcurrencyRunner;

/// <summary>
/// H1: GENERIC EF Core RowVersion conflict + explicit transaction rollback
/// mechanism test. This does NOT exercise the Approve endpoint's HTTP 409
/// handler — it validates the mechanism that handler depends on.
///
/// Order of operations (per the approved design):
///   1. Context A loads request + equipment with NO transaction open.
///   2. Context B commits a RowVersion-changing update (stales A's entities).
///   3. Context A begins a Serializable transaction, stages the Approve-like
///      change set (stock decrement, notification insert, status change).
///   4. A's SaveChangesAsync throws DbUpdateConcurrencyException (stale
///      RowVersion on the request row).
///   5. A explicitly rolls back.
///   6. Independent verification (Context C): neither staged change persisted.
///
/// H1 uses ONE sacrificial request OUTSIDE the 180-fixture manifest. That
/// request is created by the operator (documented in the README) and never
/// by this harness. Its RequestId is supplied via the manifest file
/// "h1-sacrifice.json" (requestId only; no credentials).
/// </summary>
public static class EfHarness
{
    public sealed record H1Result(
        bool ConcurrencyExceptionThrown,
        bool RollbackExplicit,
        bool StockUnchanged,
        bool NotificationAbsent,
        bool RequestUnchanged,
        string? Error);

    public sealed record H1Sacrifice(string RequestId, string EquipmentId, Guid StudentUserId, string DbName);

    /// <summary>Load the H1 sacrifice descriptor (read from disk; no secrets).</summary>
    public static H1Sacrifice LoadSacrifice(string path)
    {
        if (!File.Exists(path))
            throw new FileNotFoundException(
                $"H1 sacrifice file not found: {path}. " +
                "Create it per the README (one sacrificial request outside the 180-fixture manifest).");

        using var doc = System.Text.Json.JsonDocument.Parse(File.ReadAllText(path));
        var root = doc.RootElement;
        return new H1Sacrifice(
            root.GetProperty("requestId").GetString()!,
            root.GetProperty("equipmentId").GetString()!,
            Guid.Parse(root.GetProperty("studentUserId").GetString()!),
            root.GetProperty("database").GetString()!);
    }

    public static async Task<H1Result> RunAsync(H1Sacrifice s, string sqlConn)
    {
        if (s.DbName != "SSGearHubDb_ConcurrencyTest")
            throw new InvalidOperationException("H1 sacrifice must reference the isolated test database.");

        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseSqlServer(sqlConn)
            .Options;

        // ---- Step 1: Context A loads entities, no transaction.
        var ctxA = new ApplicationDbContext(options);
        BorrowingRequest requestA;
        Equipment equipmentA;
        int stockBefore;
        using (ctxA)
        {
            requestA = await ctxA.BorrowingRequests.AsNoTracking()
                .FirstAsync(r => r.RequestId == s.RequestId)
                ?? throw new InvalidOperationException($"Sacrificial request {s.RequestId} not found.");
            equipmentA = await ctxA.Equipment.AsNoTracking()
                .FirstAsync(e => e.EquipmentId == s.EquipmentId)
                ?? throw new InvalidOperationException($"Equipment {s.EquipmentId} not found.");
            stockBefore = equipmentA.AvailableStock;
            // Attach tracked copies with the current RowVersion values.
            ctxA.Attach(requestA);
            ctxA.Attach(equipmentA);
        }

        // ---- Step 2: Context B commits a RowVersion-changing update.
        var ctxB = new ApplicationDbContext(options);
        using (ctxB)
        {
            var reqB = await ctxB.BorrowingRequests.FirstAsync(r => r.RequestId == s.RequestId);
            reqB.UpdatedAt = DateTime.UtcNow;  // any write bumps rowversion
            await ctxB.SaveChangesAsync();
        }

        // ---- Step 3-5: Context A stages changes inside Serializable txn,
        //      attempts save, expects DbUpdateConcurrencyException, rolls back.
        bool concurrencyThrown = false;
        bool rollbackExplicit = false;
        string? error = null;

        var ctxT = new ApplicationDbContext(options);
        await using (ctxT)
        {
            // Re-load into a TRACKED context A-equivalent with the STALE RowVersion:
            // simulate by attaching the stale snapshot captured in step 1.
            // (ctxA was disposed; use its captured entity objects.)
            var tx = await ctxT.Database.BeginTransactionAsync(IsolationLevel.Serializable);

            try
            {
                // Staged Approve-like change set:
                var stagedRequest = ctxT.Entry(requestA);
                stagedRequest.Property(r => r.Status).CurrentValue = "Approved";
                stagedRequest.Property(r => r.ReviewedAt).CurrentValue = DateTime.UtcNow;
                stagedRequest.State = EntityState.Modified;   // uses STALE RowVersion

                equipmentA.AvailableStock -= 1;
                var stagedEquipment = ctxT.Entry(equipmentA);
                stagedEquipment.State = EntityState.Modified;

                ctxT.Notifications.Add(new Notification
                {
                    NotificationId = Guid.NewGuid(),
                    UserId = s.StudentUserId,
                    NotificationType = "BorrowingRequest",
                    Title = "H1 staged (must be rolled back)",
                    Message = "H1 harness staged notification; must never persist.",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                });

                await ctxT.SaveChangesAsync();  // expect DbUpdateConcurrencyException
                error = "SaveChangesAsync unexpectedly succeeded; no conflict was raised.";
            }
            catch (DbUpdateConcurrencyException)
            {
                concurrencyThrown = true;
                await tx.RollbackAsync();
                rollbackExplicit = true;
            }
            catch (Exception ex)
            {
                error = $"Unexpected exception type: {ex.GetType().Name}: {ex.Message}";
            }
            finally
            {
                if (!rollbackExplicit && tx is not null)
                    try { await tx.RollbackAsync(); } catch { /* already rolled back / failed */ }
            }
        }

        // ---- Step 6: independent verification with a fresh context.
        bool stockUnchanged, notificationAbsent, requestUnchanged;
        var ctxC = new ApplicationDbContext(options);
        using (ctxC)
        {
            var eq = await ctxC.Equipment.AsNoTracking()
                .FirstAsync(e => e.EquipmentId == s.EquipmentId);
            stockUnchanged = eq.AvailableStock == stockBefore;

            var notif = await ctxC.Notifications.AsNoTracking()
                .AnyAsync(n => n.Title == "H1 staged (must be rolled back)");
            notificationAbsent = !notif;

            var req = await ctxC.BorrowingRequests.AsNoTracking()
                .FirstAsync(r => r.RequestId == s.RequestId);
            requestUnchanged = req.Status == "Pending" && req.ReviewedAt is null;
        }

        return new H1Result(concurrencyThrown, rollbackExplicit, stockUnchanged,
            notificationAbsent, requestUnchanged, error);
    }
}
