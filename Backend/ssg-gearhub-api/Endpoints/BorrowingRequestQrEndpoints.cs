using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.DTOs.BorrowingRequests;
using ssg_gearhub_api.Models;
using ssg_gearhub_api.Services;

namespace ssg_gearhub_api.Endpoints
{
    public static class BorrowingRequestQrEndpoints
    {
        private const string InvalidQrMessage = "The QR code is invalid, expired, or no longer eligible.";

        public static IEndpointRouteBuilder MapBorrowingRequestQrEndpoints(this IEndpointRouteBuilder app)
        {
            app.MapPost("/api/borrowing-requests/{requestId}/handover-qr", async (
                string requestId,
                ApplicationDbContext db,
                BorrowingRequestQrService qrService,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                if (!context.User.IsInRole("Student")) return Results.Forbid();

                var studentIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(studentIdValue, out var studentId)) return Results.Unauthorized();

                await using var transaction = await db.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable,
                    cancellationToken);

                try
                {
                    var request = await db.BorrowingRequests.FirstOrDefaultAsync(
                        r => r.RequestId == requestId && r.UserId == studentId,
                        cancellationToken);

                    if (request is null)
                    {
                        await transaction.RollbackAsync(cancellationToken);
                        return Results.NotFound(new { message = "Borrowing request not found." });
                    }

                    if (!qrService.IsEligibleForIssue(request, studentId))
                    {
                        await transaction.RollbackAsync(cancellationToken);
                        return Results.BadRequest(new
                        {
                            message = "Only approved requests without a recorded handover can generate a handover QR."
                        });
                    }

                    var credential = await db.BorrowingRequestQrCredentials.FirstOrDefaultAsync(
                        c => c.RequestId == requestId,
                        cancellationToken);
                    var isNewCredential = credential is null;
                    credential ??= new BorrowingRequestQrCredential { RequestId = requestId };

                    var issueResponse = qrService.IssueOrRefresh(credential);
                    if (isNewCredential)
                    {
                        db.BorrowingRequestQrCredentials.Add(credential);
                    }

                    await db.SaveChangesAsync(cancellationToken);
                    await transaction.CommitAsync(cancellationToken);
                    return Results.Ok(issueResponse);
                }
                catch (DbUpdateConcurrencyException)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Results.Conflict(new
                    {
                        message = "The handover QR changed during this request. Refresh and try again."
                    });
                }
                catch (Exception exception) when (IsSqlServerDeadlock(exception))
                {
                    await RollbackAfterDeadlockAsync(transaction);
                    return Results.Conflict(new
                    {
                        message = "The handover QR changed during this request. Refresh and try again."
                    });
                }
                catch (DbUpdateException exception) when (IsUniqueConstraintViolation(exception))
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Results.Conflict(new
                    {
                        message = "The handover QR changed during this request. Refresh and try again."
                    });
                }
            })
            .WithName("IssueBorrowingRequestHandoverQr")
            .WithTags("Borrowing Request QR")
            .RequireAuthorization()
            .Produces<IssueHandoverQrResponseDto>(200).Produces(400).Produces(401).Produces(403).Produces(404).Produces(409);

            app.MapPost("/api/borrowing-requests/handover-qr/verify", async (
                VerifyHandoverQrRequestDto dto,
                ApplicationDbContext db,
                BorrowingRequestQrService qrService,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                if (!context.User.IsInRole("Admin") && !context.User.IsInRole("SSGStaff")) return Results.Forbid();

                var validationResults = new List<ValidationResult>();
                if (!Validator.TryValidateObject(dto, new ValidationContext(dto), validationResults, true))
                {
                    return Results.ValidationProblem(validationResults
                        .GroupBy(v => v.MemberNames.FirstOrDefault() ?? "QrToken")
                        .ToDictionary(g => g.Key, g => g.Select(v => v.ErrorMessage ?? "Invalid value").ToArray()));
                }

                if (!BorrowingRequestQrService.TryComputeTokenHash(dto.QrToken, out var tokenHash))
                    return Results.BadRequest(new { message = InvalidQrMessage });

                var credential = await db.BorrowingRequestQrCredentials
                    .AsNoTracking()
                    .FirstOrDefaultAsync(c => c.TokenHash == tokenHash, cancellationToken);
                if (credential is null)
                    return Results.BadRequest(new { message = InvalidQrMessage });

                var request = await db.BorrowingRequests
                    .AsNoTracking()
                    .FirstOrDefaultAsync(r => r.RequestId == credential.RequestId, cancellationToken);
                if (request is null || !qrService.IsValidForVerification(credential, request, dto.QrToken))
                    return Results.BadRequest(new { message = InvalidQrMessage });

                var student = await db.Users
                    .AsNoTracking()
                    .FirstOrDefaultAsync(u => u.UserId == request.UserId, cancellationToken);
                var equipment = await db.Equipment
                    .AsNoTracking()
                    .FirstOrDefaultAsync(e => e.EquipmentId == request.EquipmentId, cancellationToken);
                if (student is null || equipment is null)
                    return Results.BadRequest(new { message = InvalidQrMessage });

                return Results.Ok(new VerifyHandoverQrResponseDto
                {
                    RequestId = request.RequestId,
                    StudentName = student.FullName,
                    StudentId = student.StudentId,
                    EquipmentId = request.EquipmentId,
                    EquipmentName = equipment.Name,
                    Quantity = request.Quantity,
                    Status = request.Status,
                });
            })
            .WithName("VerifyBorrowingRequestHandoverQr")
            .WithTags("Borrowing Request QR")
            .RequireAuthorization()
            .Produces<VerifyHandoverQrResponseDto>(200).Produces(400).Produces(401).Produces(403);

            app.MapPatch("/api/borrowing-requests/{requestId}/release/qr", async (
                string requestId,
                VerifyHandoverQrRequestDto dto,
                ApplicationDbContext db,
                BorrowingRequestQrService qrService,
                BorrowingRequestReleaseService releaseService,
                HttpContext context,
                CancellationToken cancellationToken) =>
            {
                if (!context.User.IsInRole("Admin") && !context.User.IsInRole("SSGStaff")) return Results.Forbid();

                var adminIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(adminIdValue, out var adminId)) return Results.Unauthorized();

                var validationResults = new List<ValidationResult>();
                if (!Validator.TryValidateObject(dto, new ValidationContext(dto), validationResults, true))
                {
                    return Results.ValidationProblem(validationResults
                        .GroupBy(v => v.MemberNames.FirstOrDefault() ?? "QrToken")
                        .ToDictionary(g => g.Key, g => g.Select(v => v.ErrorMessage ?? "Invalid value").ToArray()));
                }

                if (!BorrowingRequestQrService.TryComputeTokenHash(dto.QrToken, out var tokenHash))
                    return Results.BadRequest(new { message = InvalidQrMessage });

                await using var transaction = await db.Database.BeginTransactionAsync(
                    IsolationLevel.ReadCommitted,
                    cancellationToken);

                try
                {
                    var credential = await db.BorrowingRequestQrCredentials.FirstOrDefaultAsync(
                        c => c.TokenHash == tokenHash,
                        cancellationToken);
                    if (credential is null || !string.Equals(credential.RequestId, requestId, StringComparison.Ordinal))
                    {
                        await transaction.RollbackAsync(cancellationToken);
                        return Results.BadRequest(new { message = InvalidQrMessage });
                    }

                    var requestForVerification = await db.BorrowingRequests
                        .AsNoTracking()
                        .FirstOrDefaultAsync(r => r.RequestId == credential.RequestId, cancellationToken);
                    var nowUtc = DateTime.UtcNow;
                    if (requestForVerification is null
                        || !qrService.IsValidForVerification(credential, requestForVerification, dto.QrToken, nowUtc))
                    {
                        await transaction.RollbackAsync(cancellationToken);
                        return Results.BadRequest(new { message = InvalidQrMessage });
                    }

                    credential.ConsumedAtUtc = nowUtc;
                    var releaseResult = await releaseService.ReleaseWithinTransactionAsync(
                        requestId,
                        adminId,
                        "QR",
                        cancellationToken);

                    if (releaseResult.Outcome != BorrowingRequestReleaseOutcome.Released)
                    {
                        await transaction.RollbackAsync(cancellationToken);
                        if (releaseResult.Outcome == BorrowingRequestReleaseOutcome.Conflict)
                            return Results.Conflict(new { message = releaseResult.Message });

                        return Results.Conflict(new { message = InvalidQrMessage });
                    }

                    await transaction.CommitAsync(cancellationToken);

                    return Results.Ok(new
                    {
                        requestId = releaseResult.Request!.RequestId,
                        status = releaseResult.Request.Status,
                        releasedAt = releaseResult.Request.ReleasedAt,
                        releaseMethod = releaseResult.Request.ReleaseMethod,
                    });
                }
                catch (Exception exception) when (IsSqlServerDeadlock(exception))
                {
                    await RollbackAfterDeadlockAsync(transaction);
                    return Results.Conflict(new
                    {
                        message = "The handover QR changed during this request. Refresh and try again."
                    });
                }
            })
            .WithName("ConfirmBorrowingRequestQrRelease")
            .WithTags("Borrowing Request QR")
            .RequireAuthorization()
            .Produces(200).Produces(400).Produces(401).Produces(403).Produces(409);

            return app;
        }

        private static bool IsSqlServerDeadlock(Exception exception)
        {
            for (Exception? current = exception; current is not null; current = current.InnerException)
            {
                if (current is Microsoft.Data.SqlClient.SqlException sqlException
                    && sqlException.Number == 1205)
                {
                    return true;
                }
            }

            return false;
        }

        private static async Task RollbackAfterDeadlockAsync(
            Microsoft.EntityFrameworkCore.Storage.IDbContextTransaction transaction)
        {
            try
            {
                await transaction.RollbackAsync(CancellationToken.None);
            }
            catch (InvalidOperationException)
            {
                // SQL Server may already have rolled back the deadlock victim.
            }
            catch (Microsoft.Data.SqlClient.SqlException exception) when (exception.Number is 1205 or 3903)
            {
                // SQL Server reports no active transaction if it already aborted it.
            }
            catch (Exception)
            {
                // Preserve the deadlock response if rollback itself cannot complete.
            }
        }

        private static bool IsUniqueConstraintViolation(DbUpdateException exception)
        {
            return exception.GetBaseException() is Microsoft.Data.SqlClient.SqlException sqlException
                && (sqlException.Number == 2601 || sqlException.Number == 2627);
        }
    }
}
