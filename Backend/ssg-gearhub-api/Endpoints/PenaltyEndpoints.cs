using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.DTOs.Penalties;
using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Endpoints
{
    public static class PenaltyEndpoints
    {
        public static IEndpointRouteBuilder MapPenaltyEndpoints(
            this IEndpointRouteBuilder app)
        {
            app.MapPost("/api/penalties",
                async (
                    CreatePenaltyDto dto,
                    ApplicationDbContext db,
                    HttpContext context) =>
                {
                    if (!context.User.IsInRole("Admin"))
                    {
                        return Results.Forbid();
                    }

                    var adminIdValue = context.User
                        .FindFirst(ClaimTypes.NameIdentifier)?.Value;

                    if (!Guid.TryParse(adminIdValue, out var adminId))
                    {
                        return Results.Unauthorized();
                    }

                    var validationResults = new List<ValidationResult>();

                    var isValid = Validator.TryValidateObject(
                        dto,
                        new ValidationContext(dto),
                        validationResults,
                        validateAllProperties: true);

                    if (!isValid)
                    {
                        var errors = validationResults
                            .GroupBy(e => e.MemberNames.FirstOrDefault() ?? "General")
                            .ToDictionary(
                                group => group.Key,
                                group => group.Select(e =>
                                    e.ErrorMessage ?? "Invalid value").ToArray());

                        return Results.ValidationProblem(errors);
                    }

                    var request = await db.BorrowingRequests
                        .FirstOrDefaultAsync(r => r.RequestId == dto.RequestId);

                    if (request == null)
                    {
                        return Results.NotFound(new
                        {
                            message = "Borrowing request not found."
                        });
                    }

                    if (request.Status != "Returned" ||
                        !request.AdminReturnConfirmed)
                    {
                        return Results.BadRequest(new
                        {
                            message = "Penalty can only be assessed after the equipment return is confirmed."
                        });
                    }

                    var existingPenalty = await db.Penalties
                        .AnyAsync(p => p.RequestId == request.RequestId);

                    if (existingPenalty)
                    {
                        return Results.BadRequest(new
                        {
                            message = "A penalty has already been assessed for this borrowing request."
                        });
                    }

                    var penalty = new Penalty
                    {
                        PenaltyId = Guid.NewGuid(),
                        UserId = request.UserId,
                        RequestId = request.RequestId,
                        Reason = dto.Reason,
                        Amount = dto.Amount,
                        Status = "Unpaid",
                        AssessedDate = DateOnly.FromDateTime(DateTime.UtcNow),
                        AssessedByAdminId = adminId
                    };

                    db.Penalties.Add(penalty);

                    var studentPreference = await db.NotificationPreferences
                        .FirstOrDefaultAsync(p => p.UserId == request.UserId);

                    var notifyPenalties = studentPreference?.NotifyPenalties ?? true;

                    if (notifyPenalties)
                    {
                        db.Notifications.Add(new Notification
                        {
                            NotificationId = Guid.NewGuid(),
                            UserId = request.UserId,
                            NotificationType = "Penalty",
                            Title = "Penalty assessed",
                            Message = $"A penalty of \u20B1{penalty.Amount:F2} has been assessed for your borrowing request. Reason: {penalty.Reason}",
                            IsRead = false,
                            CreatedAt = DateTime.UtcNow
                        });
                    }

                    await db.SaveChangesAsync();

                    var response = new PenaltyResponseDto
                    {
                        PenaltyId = penalty.PenaltyId,
                        UserId = penalty.UserId,
                        RequestId = penalty.RequestId,
                        Reason = penalty.Reason,
                        Amount = penalty.Amount,
                        Status = penalty.Status,
                        AssessedDate = penalty.AssessedDate,
                        AssessedByAdminId = penalty.AssessedByAdminId,
                        ResolvedDate = penalty.ResolvedDate,
                        ResolvedByAdminId = penalty.ResolvedByAdminId
                    };

                    return Results.Created(
                        $"/api/penalties/{penalty.PenaltyId}",
                        response);
                })
                .WithName("AdminCreatePenalty")
                .WithTags("Penalties")
                .RequireAuthorization()
                .Produces<PenaltyResponseDto>(StatusCodes.Status201Created)
                .Produces(StatusCodes.Status400BadRequest)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden)
                .Produces(StatusCodes.Status404NotFound);

            app.MapGet("/api/penalties",
                async (
                    ApplicationDbContext db,
                    HttpContext context) =>
                {
                    if (!context.User.IsInRole("Admin"))
                    {
                        return Results.Forbid();
                    }

                    var penalties = await db.Penalties
                        .OrderByDescending(p => p.AssessedDate)
                        .Select(p => new PenaltyResponseDto
                        {
                            PenaltyId = p.PenaltyId,
                            UserId = p.UserId,
                            RequestId = p.RequestId,
                            Reason = p.Reason,
                            Amount = p.Amount,
                            Status = p.Status,
                            AssessedDate = p.AssessedDate,
                            AssessedByAdminId = p.AssessedByAdminId,
                            ResolvedDate = p.ResolvedDate,
                            ResolvedByAdminId = p.ResolvedByAdminId
                        })
                        .ToListAsync();

                    return Results.Ok(penalties);
                })
                .WithName("AdminGetAllPenalties")
                .WithTags("Penalties")
                .RequireAuthorization()
                .Produces<List<PenaltyResponseDto>>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden);

            app.MapGet("/api/penalties/my",
                async (
                    ApplicationDbContext db,
                    HttpContext context) =>
                {
                    if (!context.User.IsInRole("Student"))
                    {
                        return Results.Forbid();
                    }

                    var userIdValue = context.User
                        .FindFirst(ClaimTypes.NameIdentifier)?.Value;

                    if (!Guid.TryParse(userIdValue, out var userId))
                    {
                        return Results.Unauthorized();
                    }

                    var penalties = await db.Penalties
                        .Where(p => p.UserId == userId)
                        .OrderByDescending(p => p.AssessedDate)
                        .Select(p => new PenaltyResponseDto
                        {
                            PenaltyId = p.PenaltyId,
                            UserId = p.UserId,
                            RequestId = p.RequestId,
                            Reason = p.Reason,
                            Amount = p.Amount,
                            Status = p.Status,
                            AssessedDate = p.AssessedDate,
                            AssessedByAdminId = p.AssessedByAdminId,
                            ResolvedDate = p.ResolvedDate,
                            ResolvedByAdminId = p.ResolvedByAdminId
                        })
                        .ToListAsync();

                    return Results.Ok(penalties);
                })
                .WithName("StudentGetMyPenalties")
                .WithTags("Penalties")
                .RequireAuthorization()
                .Produces<List<PenaltyResponseDto>>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden);

            app.MapPatch("/api/penalties/{penaltyId:guid}/resolve",
                async (
                    Guid penaltyId,
                    ApplicationDbContext db,
                    HttpContext context) =>
                {
                    if (!context.User.IsInRole("Admin"))
                    {
                        return Results.Forbid();
                    }

                    var adminIdValue = context.User
                        .FindFirst(ClaimTypes.NameIdentifier)?.Value;

                    if (!Guid.TryParse(adminIdValue, out var adminId))
                    {
                        return Results.Unauthorized();
                    }

                    var penalty = await db.Penalties
                        .FirstOrDefaultAsync(p => p.PenaltyId == penaltyId);

                    if (penalty == null)
                    {
                        return Results.NotFound(new
                        {
                            message = "Penalty not found."
                        });
                    }

                    if (penalty.Status != "Unpaid")
                    {
                        return Results.BadRequest(new
                        {
                            message = "Only unpaid penalties can be resolved."
                        });
                    }

                    penalty.Status = "Paid";
                    penalty.ResolvedDate =
                        DateOnly.FromDateTime(DateTime.UtcNow);
                    penalty.ResolvedByAdminId = adminId;

                    await db.SaveChangesAsync();

                    var response = new PenaltyResponseDto
                    {
                        PenaltyId = penalty.PenaltyId,
                        UserId = penalty.UserId,
                        RequestId = penalty.RequestId,
                        Reason = penalty.Reason,
                        Amount = penalty.Amount,
                        Status = penalty.Status,
                        AssessedDate = penalty.AssessedDate,
                        AssessedByAdminId = penalty.AssessedByAdminId,
                        ResolvedDate = penalty.ResolvedDate,
                        ResolvedByAdminId = penalty.ResolvedByAdminId
                    };

                    return Results.Ok(response);
                })
                .WithName("AdminResolvePenalty")
                .WithTags("Penalties")
                .RequireAuthorization()
                .Produces<PenaltyResponseDto>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status400BadRequest)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden)
                .Produces(StatusCodes.Status404NotFound);

            return app;
        }
    }
}
