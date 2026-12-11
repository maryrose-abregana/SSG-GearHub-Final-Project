using System.Data;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Services
{
    public enum BorrowingRequestReleaseOutcome
    {
        Released,
        NotFound,
        NotEligible,
        Conflict,
    }

    public sealed record BorrowingRequestReleaseResult(
        BorrowingRequestReleaseOutcome Outcome,
        BorrowingRequest? Request = null,
        string? Message = null);

    public sealed class BorrowingRequestReleaseService
    {
        private readonly ApplicationDbContext _db;

        public BorrowingRequestReleaseService(ApplicationDbContext db)
        {
            _db = db;
        }

        public async Task<BorrowingRequestReleaseResult> ReleaseAsync(
            string requestId,
            Guid releasedByAdminId,
            string releaseMethod,
            CancellationToken cancellationToken = default)
        {
            ValidateReleaseMethod(releaseMethod);

            await using var transaction = await _db.Database.BeginTransactionAsync(
                IsolationLevel.ReadCommitted,
                cancellationToken);

            var result = await ReleaseWithinTransactionAsync(
                requestId,
                releasedByAdminId,
                releaseMethod,
                cancellationToken);

            if (result.Outcome != BorrowingRequestReleaseOutcome.Released)
            {
                await transaction.RollbackAsync(cancellationToken);
                return result;
            }

            await transaction.CommitAsync(cancellationToken);
            return result;
        }

        /// <summary>
        /// Applies and saves the release within a caller-owned transaction.
        /// Future QR confirmation can update its credential in this same
        /// transaction before committing it.
        /// </summary>
        public async Task<BorrowingRequestReleaseResult> ReleaseWithinTransactionAsync(
            string requestId,
            Guid releasedByAdminId,
            string releaseMethod,
            CancellationToken cancellationToken = default)
        {
            ValidateReleaseMethod(releaseMethod);

            if (_db.Database.CurrentTransaction is null)
            {
                throw new InvalidOperationException(
                    "ReleaseWithinTransactionAsync requires an active database transaction.");
            }

            var request = await _db.BorrowingRequests
                .FirstOrDefaultAsync(r => r.RequestId == requestId, cancellationToken);

            if (request is null)
            {
                return new BorrowingRequestReleaseResult(
                    BorrowingRequestReleaseOutcome.NotFound,
                    Message: "Borrowing request not found.");
            }

            // The manual endpoint performs a preflight read to preserve its
            // existing response ordering. Refresh a tracked instance here so
            // eligibility is checked against the current database row.
            await _db.Entry(request).ReloadAsync(cancellationToken);
            if (_db.Entry(request).State == EntityState.Detached)
            {
                return new BorrowingRequestReleaseResult(
                    BorrowingRequestReleaseOutcome.NotFound,
                    Message: "Borrowing request not found.");
            }

            if (request.Status != "Approved")
            {
                return new BorrowingRequestReleaseResult(
                    BorrowingRequestReleaseOutcome.NotEligible,
                    Message: "Only approved requests can be released.");
            }

            if (request.PhysicalHandoverRecorded)
            {
                return new BorrowingRequestReleaseResult(
                    BorrowingRequestReleaseOutcome.NotEligible,
                    Message: "Equipment handover has already been recorded.");
            }

            var releasedAt = DateTime.UtcNow;
            request.PhysicalHandoverRecorded = true;
            request.ReleasedByAdminId = releasedByAdminId;
            request.ReleasedAt = releasedAt;
            request.Status = "Borrowed";
            request.UpdatedAt = releasedAt;
            request.ReleaseMethod = releaseMethod;

            try
            {
                await _db.SaveChangesAsync(cancellationToken);
            }
            catch (DbUpdateConcurrencyException)
            {
                return new BorrowingRequestReleaseResult(
                    BorrowingRequestReleaseOutcome.Conflict,
                    Message: "This request was just updated by another user. Refresh and try again.");
            }

            return new BorrowingRequestReleaseResult(
                BorrowingRequestReleaseOutcome.Released,
                Request: request);
        }

        private static void ValidateReleaseMethod(string releaseMethod)
        {
            if (releaseMethod is not ("Manual" or "QR"))
            {
                throw new ArgumentOutOfRangeException(
                    nameof(releaseMethod),
                    "Release method must be Manual or QR.");
            }
        }
    }
}
