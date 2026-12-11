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
    public static class BorrowingRequestEndpoints
    {
        public static IEndpointRouteBuilder MapBorrowingRequestEndpoints(this IEndpointRouteBuilder app)
        {
            app.MapPost("/api/borrowing-requests", async (
                CreateBorrowingRequestDto dto, ApplicationDbContext db, HttpContext context) =>
            {
                if (!context.User.IsInRole("Student")) return Results.Forbid();

                var userIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(userIdValue, out var userId)) return Results.Unauthorized();

                var user = await db.Users.FirstOrDefaultAsync(u => u.UserId == userId && u.AccountStatus == "Active");
                if (user == null) return Results.Unauthorized();

                var validationResults = new List<ValidationResult>();
                var isValid = Validator.TryValidateObject(dto, new ValidationContext(dto), validationResults, true);
                if (!isValid)
                {
                    var errors = validationResults.GroupBy(e => e.MemberNames.FirstOrDefault() ?? "General")
                        .ToDictionary(group => group.Key, group => group.Select(e => e.ErrorMessage ?? "Invalid value").ToArray());
                    return Results.ValidationProblem(errors);
                }

                if (!dto.AgreementAccepted)
                    return Results.BadRequest(new { message = "You must accept the borrowing agreement." });
                if (dto.IntendedBorrowingDate < DateOnly.FromDateTime(DateTime.UtcNow))
                    return Results.BadRequest(new { message = "Borrowing date cannot be in the past." });
                if (dto.ExpectedReturnDate <= dto.IntendedBorrowingDate)
                    return Results.BadRequest(new { message = "Expected return date must be after borrowing date." });

                var equipment = await db.Equipment.FirstOrDefaultAsync(e => e.EquipmentId == dto.EquipmentId && !e.IsDeleted);
                if (equipment == null)
                    return Results.NotFound(new { message = "Equipment not found or is archived." });
                if (dto.Quantity > equipment.AvailableStock)
                    return Results.BadRequest(new { message = "Requested quantity exceeds available stock.", availableStock = equipment.AvailableStock });

                var request = new BorrowingRequest
                {
                    RequestId = Guid.NewGuid().ToString(), UserId = userId, EquipmentId = equipment.EquipmentId,
                    Quantity = dto.Quantity, IntendedBorrowingDate = dto.IntendedBorrowingDate,
                    ExpectedReturnDate = dto.ExpectedReturnDate, Purpose = dto.Purpose.Trim(), Status = "Pending",
                    AgreementAccepted = true, AgreementAcceptedAt = DateTime.UtcNow,
                    SubmittedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow
                };
                db.BorrowingRequests.Add(request);

                var adminUserIds = await db.Users.Where(u => (u.Role == "Admin" || u.Role == "SSGStaff") && u.AccountStatus == "Active")
                    .Select(u => u.UserId).ToListAsync();
                var adminPreferences = await db.NotificationPreferences.Where(p => adminUserIds.Contains(p.UserId)).ToListAsync();

                foreach (var adminUserId in adminUserIds)
                {
                    var preference = adminPreferences.FirstOrDefault(p => p.UserId == adminUserId);
                    if (preference?.NotifyRequests ?? true)
                    {
                        db.Notifications.Add(new Notification
                        {
                            NotificationId = Guid.NewGuid(), UserId = adminUserId, NotificationType = "BorrowingRequest",
                            Title = "New borrowing request", Message = $"{user.FullName} submitted a borrowing request for {equipment.Name}.",
                            IsRead = false, CreatedAt = DateTime.UtcNow
                        });
                    }
                }

                await db.SaveChangesAsync();
                return Results.Created($"/api/borrowing-requests/{request.RequestId}", request);
            })
            .WithName("CreateBorrowingRequest").WithTags("Borrowing Requests").RequireAuthorization()
            .Produces<BorrowingRequest>(201).Produces(400).Produces(401).Produces(403).Produces(404);

            app.MapGet("/api/borrowing-requests/my", async (ApplicationDbContext db, HttpContext context) =>
            {
                if (!context.User.IsInRole("Student")) return Results.Forbid();

                var userIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(userIdValue, out var userId)) return Results.Unauthorized();
                var requests = await db.BorrowingRequests.Where(r => r.UserId == userId)
                    .OrderByDescending(r => r.SubmittedAt).ToListAsync();
                return Results.Ok(requests);
            })
            .WithName("GetMyBorrowingRequests").WithTags("Borrowing Requests").RequireAuthorization()
            .Produces<List<BorrowingRequest>>(200).Produces(401);

            app.MapGet("/api/borrowing-requests/admin/all", async (ApplicationDbContext db, HttpContext context) =>
            {
                if (!context.User.IsInRole("Admin") && !context.User.IsInRole("SSGStaff")) return Results.Forbid();
                var requests = await (
                    from request in db.BorrowingRequests.AsNoTracking()
                    join student in db.Users.AsNoTracking() on request.UserId equals student.UserId
                    orderby request.SubmittedAt descending
                    select new StaffBorrowingRequestResponseDto
                    {
                        RequestId = request.RequestId,
                        UserId = request.UserId,
                        EquipmentId = request.EquipmentId,
                        Quantity = request.Quantity,
                        IntendedBorrowingDate = request.IntendedBorrowingDate,
                        ExpectedReturnDate = request.ExpectedReturnDate,
                        ActualReturnDate = request.ActualReturnDate,
                        Purpose = request.Purpose,
                        Status = request.Status,
                        RejectionReason = request.RejectionReason,
                        AgreementAccepted = request.AgreementAccepted,
                        AgreementAcceptedAt = request.AgreementAcceptedAt,
                        PhysicalHandoverRecorded = request.PhysicalHandoverRecorded,
                        ReleasedByAdminId = request.ReleasedByAdminId,
                        ReleasedAt = request.ReleasedAt,
                        ReleaseMethod = request.ReleaseMethod,
                        ReviewedByAdminId = request.ReviewedByAdminId,
                        ReviewedAt = request.ReviewedAt,
                        AdminReturnConfirmed = request.AdminReturnConfirmed,
                        ReturnRequestedAt = request.ReturnRequestedAt,
                        ReturnCondition = request.ReturnCondition,
                        InspectionNotes = request.InspectionNotes,
                        ReceivedByAdminId = request.ReceivedByAdminId,
                        ReturnedAt = request.ReturnedAt,
                        SubmittedAt = request.SubmittedAt,
                        UpdatedAt = request.UpdatedAt,
                        RowVersion = request.RowVersion,
                        StudentName = student.FullName,
                        StudentId = student.StudentId,
                    }).ToListAsync();
                return Results.Ok(requests);
            })
            .WithName("AdminGetAllBorrowingRequests").WithTags("Borrowing Requests").RequireAuthorization()
            .Produces<List<StaffBorrowingRequestResponseDto>>(200).Produces(403).Produces(401);

            app.MapPatch("/api/borrowing-requests/{requestId}/reject", async (
                string requestId, RejectBorrowingRequestDto dto, ApplicationDbContext db, HttpContext context) =>
            {
                if (!context.User.IsInRole("Admin") && !context.User.IsInRole("SSGStaff")) return Results.Forbid();

                var validationResults = new List<ValidationResult>();
                if (!Validator.TryValidateObject(dto, new ValidationContext(dto), validationResults, true))
                {
                    var errors = validationResults.GroupBy(e => e.MemberNames.FirstOrDefault() ?? "General")
                        .ToDictionary(group => group.Key, group => group.Select(e => e.ErrorMessage ?? "Invalid value").ToArray());
                    return Results.ValidationProblem(errors);
                }

                var request = await db.BorrowingRequests.FirstOrDefaultAsync(r => r.RequestId == requestId);
                if (request == null) return Results.NotFound(new { message = "Borrowing request not found." });
                if (request.Status != "Pending") return Results.BadRequest(new { message = "Only pending requests can be rejected." });

                var adminIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(adminIdValue, out var adminId)) return Results.Unauthorized();

                request.Status = "Rejected"; request.RejectionReason = dto.RejectionReason.Trim();
                request.ReviewedByAdminId = adminId; request.ReviewedAt = DateTime.UtcNow; request.UpdatedAt = DateTime.UtcNow;

                var studentPreference = await db.NotificationPreferences.FirstOrDefaultAsync(p => p.UserId == request.UserId);
                if (studentPreference?.NotifyRequests ?? true)
                {
                    var equipment = await db.Equipment.FirstOrDefaultAsync(e => e.EquipmentId == request.EquipmentId);
                    var equipmentName = equipment?.Name ?? request.EquipmentId;
                    db.Notifications.Add(new Notification
                    {
                        NotificationId = Guid.NewGuid(), UserId = request.UserId, NotificationType = "BorrowingRequest",
                        Title = "Borrowing request rejected", Message = $"Your borrowing request for {equipmentName} was rejected. Reason: {request.RejectionReason}",
                        IsRead = false, CreatedAt = DateTime.UtcNow
                    });
                }
                try
                {
                    await db.SaveChangesAsync();
                }
                catch (DbUpdateConcurrencyException)
                {
                    return Results.Conflict(new { message = "This request was just updated by another user. Refresh and try again." });
                }
                return Results.Ok(request);
            })
            .WithName("AdminRejectBorrowingRequest").WithTags("Borrowing Requests").RequireAuthorization()
            .Produces<BorrowingRequest>(200).Produces(400).Produces(401).Produces(403).Produces(404).Produces(409);

            app.MapPatch("/api/borrowing-requests/{requestId}/approve", async (
                string requestId, ApplicationDbContext db, HttpContext context) =>
            {
                if (!context.User.IsInRole("Admin") && !context.User.IsInRole("SSGStaff")) return Results.Forbid();
                var adminIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(adminIdValue, out var adminId)) return Results.Unauthorized();

                await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.ReadCommitted);
                var request = await db.BorrowingRequests.FirstOrDefaultAsync(r => r.RequestId == requestId);
                if (request == null) { await transaction.RollbackAsync(); return Results.NotFound(new { message = "Borrowing request not found." }); }
                if (request.Status != "Pending") { await transaction.RollbackAsync(); return Results.BadRequest(new { message = "Only pending requests can be approved." }); }

                var equipment = await db.Equipment.FirstOrDefaultAsync(e => e.EquipmentId == request.EquipmentId && !e.IsDeleted);
                if (equipment == null) { await transaction.RollbackAsync(); return Results.BadRequest(new { message = "Equipment is unavailable or archived." }); }
                if (request.Quantity > equipment.AvailableStock) { await transaction.RollbackAsync(); return Results.BadRequest(new { message = "Insufficient available stock.", availableStock = equipment.AvailableStock }); }

                equipment.AvailableStock -= request.Quantity; equipment.UpdatedAt = DateTime.UtcNow;
                request.Status = "Approved"; request.ReviewedByAdminId = adminId; request.ReviewedAt = DateTime.UtcNow; request.UpdatedAt = DateTime.UtcNow;

                var studentPreference = await db.NotificationPreferences.FirstOrDefaultAsync(p => p.UserId == request.UserId);
                if (studentPreference?.NotifyRequests ?? true)
                    db.Notifications.Add(new Notification
                    {
                        NotificationId = Guid.NewGuid(), UserId = request.UserId, NotificationType = "BorrowingRequest",
                        Title = "Borrowing request approved", Message = $"Your borrowing request for {equipment.Name} has been approved.",
                        IsRead = false, CreatedAt = DateTime.UtcNow
                    });

                try
                {
                    await db.SaveChangesAsync(); await transaction.CommitAsync();
                }
                catch (DbUpdateConcurrencyException)
                {
                    await transaction.RollbackAsync();
                    return Results.Conflict(new { message = "This request or the equipment stock was just changed by another user. Refresh and try again." });
                }
                return Results.Ok(request);
            })
            .WithName("AdminApproveBorrowingRequest").WithTags("Borrowing Requests").RequireAuthorization()
            .Produces<BorrowingRequest>(200).Produces(400).Produces(401).Produces(403).Produces(404).Produces(409);

            app.MapPatch("/api/borrowing-requests/{requestId}/release", async (
                string requestId, ApplicationDbContext db, BorrowingRequestReleaseService releaseService, HttpContext context) =>
            {
                if (!context.User.IsInRole("Admin") && !context.User.IsInRole("SSGStaff")) return Results.Forbid();
                var request = await db.BorrowingRequests.FirstOrDefaultAsync(r => r.RequestId == requestId);
                if (request == null) return Results.NotFound(new { message = "Borrowing request not found." });
                if (request.Status != "Approved") return Results.BadRequest(new { message = "Only approved requests can be released." });
                if (request.PhysicalHandoverRecorded) return Results.BadRequest(new { message = "Equipment handover has already been recorded." });

                var adminIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(adminIdValue, out var adminId)) return Results.Unauthorized();

                var result = await releaseService.ReleaseAsync(requestId, adminId, "Manual");
                return result.Outcome switch
                {
                    BorrowingRequestReleaseOutcome.Released => Results.Ok(result.Request),
                    BorrowingRequestReleaseOutcome.NotFound => Results.NotFound(new { message = result.Message }),
                    BorrowingRequestReleaseOutcome.NotEligible => Results.BadRequest(new { message = result.Message }),
                    BorrowingRequestReleaseOutcome.Conflict => Results.Conflict(new { message = result.Message }),
                    _ => Results.StatusCode(StatusCodes.Status500InternalServerError),
                };
            })
            .WithName("AdminRecordEquipmentHandover").WithTags("Borrowing Requests").RequireAuthorization()
            .Produces<BorrowingRequest>(200).Produces(400).Produces(401).Produces(403).Produces(404).Produces(409);

            app.MapPatch("/api/borrowing-requests/{requestId}/return-request", async (
                string requestId, ApplicationDbContext db, HttpContext context) =>
            {
                if (!context.User.IsInRole("Student")) return Results.Forbid();
                var userIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(userIdValue, out var userId)) return Results.Unauthorized();

                var request = await db.BorrowingRequests.FirstOrDefaultAsync(r => r.RequestId == requestId && r.UserId == userId);
                if (request == null) return Results.NotFound(new { message = "Borrowing request not found." });
                if (request.Status != "Borrowed") return Results.BadRequest(new { message = "Only borrowed equipment can be returned." });
                if (!request.PhysicalHandoverRecorded) return Results.BadRequest(new { message = "Equipment handover has not been recorded." });

                var requestedAt = DateTime.UtcNow;
                request.ReturnRequestedAt = requestedAt;
                request.Status = "Return Requested";
                request.UpdatedAt = requestedAt;

                var adminStaffUserIds = await db.Users
                    .Where(u => (u.Role == "Admin" || u.Role == "SSGStaff") && u.AccountStatus == "Active")
                    .Select(u => u.UserId)
                    .ToListAsync();
                var adminStaffPreferences = await db.NotificationPreferences
                    .Where(p => adminStaffUserIds.Contains(p.UserId))
                    .ToDictionaryAsync(p => p.UserId);

                foreach (var recipientId in adminStaffUserIds)
                {
                    if (adminStaffPreferences.TryGetValue(recipientId, out var preference) && !preference.NotifyRequests)
                        continue;

                    db.Notifications.Add(new Notification
                    {
                        NotificationId = Guid.NewGuid(),
                        UserId = recipientId,
                        NotificationType = "BorrowingRequest",
                        Title = "Equipment return requested",
                        Message = $"A return was requested for {request.EquipmentId} (request {request.RequestId}).",
                        IsRead = false,
                        CreatedAt = requestedAt,
                    });
                }

                try
                {
                    await db.SaveChangesAsync();
                }
                catch (DbUpdateConcurrencyException)
                {
                    return Results.Conflict(new { message = "This request was just updated. Refresh and try again." });
                }
                return Results.Ok(request);
            })
            .WithName("StudentRequestEquipmentReturn").WithTags("Borrowing Requests").RequireAuthorization()
            .Produces<BorrowingRequest>(200).Produces(400).Produces(401).Produces(403).Produces(404).Produces(409);

            app.MapPatch("/api/borrowing-requests/{requestId}/confirm-return", async (
                string requestId, ConfirmReturnDto dto, ApplicationDbContext db, HttpContext context) =>
            {
                if (!context.User.IsInRole("Admin") && !context.User.IsInRole("SSGStaff")) return Results.Forbid();
                var adminIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(adminIdValue, out var adminId)) return Results.Unauthorized();

                var validationResults = new List<ValidationResult>();
                if (!Validator.TryValidateObject(dto, new ValidationContext(dto), validationResults, true))
                    return Results.ValidationProblem(validationResults.GroupBy(v => v.MemberNames.FirstOrDefault() ?? "")
                        .ToDictionary(g => g.Key, g => g.Select(v => v.ErrorMessage ?? "Invalid value").ToArray()));

                var request = await db.BorrowingRequests.FirstOrDefaultAsync(r => r.RequestId == requestId);
                if (request == null) return Results.NotFound(new { message = "Borrowing request not found." });
                if (request.Status != "Return Requested") return Results.BadRequest(new { message = "Only borrowing requests with status 'Return Requested' can be confirmed." });
                if (request.AdminReturnConfirmed) return Results.BadRequest(new { message = "The return has already been confirmed." });

                var equipment = await db.Equipment.FirstOrDefaultAsync(e => e.EquipmentId == request.EquipmentId);
                if (equipment == null) return Results.NotFound(new { message = "Equipment not found or archived." });
                if (equipment.AvailableStock + request.Quantity > equipment.TotalStock)
                    return Results.BadRequest(new { message = "Returning this equipment would exceed the total stock." });

                equipment.AvailableStock += request.Quantity; equipment.UpdatedAt = DateTime.UtcNow;
                request.AdminReturnConfirmed = true; request.ReturnCondition = dto.ReturnCondition.Trim();
                request.InspectionNotes = dto.InspectionNotes?.Trim(); request.ReceivedByAdminId = adminId;
                request.ReturnedAt = DateTime.UtcNow; request.ActualReturnDate = DateOnly.FromDateTime(DateTime.UtcNow);
                request.Status = "Returned"; request.UpdatedAt = DateTime.UtcNow;
                try
                {
                    await db.SaveChangesAsync();
                }
                catch (DbUpdateConcurrencyException)
                {
                    return Results.Conflict(new { message = "This return was already processed or the equipment was just changed by another user. Refresh and try again." });
                }
                return Results.Ok(request);
            })
            .WithName("ConfirmBorrowingRequestReturn").WithTags("Borrowing Requests").RequireAuthorization()
            .Produces<BorrowingRequest>(200).Produces(400).Produces(401).Produces(403).Produces(404).Produces(409);

            return app;
        }
    }
}
