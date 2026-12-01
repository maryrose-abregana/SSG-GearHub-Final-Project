using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.DTOs.Feedback;
using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Endpoints
{
    public static class FeedbackEndpoints
    {
        public static IEndpointRouteBuilder MapFeedbackEndpoints(
            this IEndpointRouteBuilder app)
        {
            app.MapPost("/api/feedback",
                async (
                    CreateFeedbackDto dto,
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

                    var user = await db.Users
                        .FirstOrDefaultAsync(u =>
                            u.UserId == userId &&
                            u.AccountStatus == "Active");

                    if (user == null)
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
                            .GroupBy(e =>
                                e.MemberNames.FirstOrDefault() ?? "General")
                            .ToDictionary(
                                group => group.Key,
                                group => group.Select(e =>
                                    e.ErrorMessage ?? "Invalid value").ToArray());

                        return Results.ValidationProblem(errors);
                    }

                    var request = await db.BorrowingRequests
                        .FirstOrDefaultAsync(r =>
                            r.RequestId == dto.RequestId &&
                            r.UserId == userId);

                    if (request == null)
                    {
                        return Results.NotFound(new
                        {
                            message = "Borrowing request not found."
                        });
                    }

                    if (request.Status != "Returned")
                    {
                        return Results.BadRequest(new
                        {
                            message = "Feedback can only be submitted after the equipment has been returned."
                        });
                    }

                    var alreadySubmitted = await db.Feedbacks
                        .AnyAsync(f => f.RequestId == request.RequestId);

                    if (alreadySubmitted)
                    {
                        return Results.BadRequest(new
                        {
                            message = "Feedback has already been submitted for this borrowing request."
                        });
                    }

                    var feedback = new Feedback
                    {
                        FeedbackId = Guid.NewGuid(),
                        RequestId = request.RequestId,
                        UserId = userId,
                        BorrowingExperienceRating = dto.BorrowingExperienceRating,
                        EquipmentRating = dto.EquipmentRating,
                        Comments = string.IsNullOrWhiteSpace(dto.Comments)
                            ? null
                            : dto.Comments.Trim(),
                        Status = "Pending",
                        CreatedAt = DateTime.UtcNow
                    };

                    db.Feedbacks.Add(feedback);
                    await db.SaveChangesAsync();

                    var response = new FeedbackResponseDto
                    {
                        FeedbackId = feedback.FeedbackId,
                        RequestId = feedback.RequestId,
                        UserId = feedback.UserId,
                        BorrowingExperienceRating = feedback.BorrowingExperienceRating,
                        EquipmentRating = feedback.EquipmentRating,
                        Comments = feedback.Comments,
                        Status = feedback.Status,
                        ReviewedByAdminId = feedback.ReviewedByAdminId,
                        ReviewedAt = feedback.ReviewedAt,
                        CreatedAt = feedback.CreatedAt
                    };

                    return Results.Created(
                        $"/api/feedback/{feedback.FeedbackId}",
                        response);
                })
                .WithName("CreateFeedback")
                .WithTags("Feedback")
                .RequireAuthorization()
                .Produces<FeedbackResponseDto>(StatusCodes.Status201Created)
                .Produces(StatusCodes.Status400BadRequest)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden)
                .Produces(StatusCodes.Status404NotFound);

            app.MapGet("/api/feedback",
                async (
                    ApplicationDbContext db,
                    HttpContext context) =>
                {
                    if (!context.User.IsInRole("Admin"))
                    {
                        return Results.Forbid();
                    }

                    var feedbacks = await db.Feedbacks
                        .OrderByDescending(f => f.CreatedAt)
                        .Select(f => new FeedbackResponseDto
                        {
                            FeedbackId = f.FeedbackId,
                            RequestId = f.RequestId,
                            UserId = f.UserId,
                            BorrowingExperienceRating = f.BorrowingExperienceRating,
                            EquipmentRating = f.EquipmentRating,
                            Comments = f.Comments,
                            Status = f.Status,
                            ReviewedByAdminId = f.ReviewedByAdminId,
                            ReviewedAt = f.ReviewedAt,
                            CreatedAt = f.CreatedAt
                        })
                        .ToListAsync();

                    return Results.Ok(feedbacks);
                })
                .WithName("AdminGetAllFeedback")
                .WithTags("Feedback")
                .RequireAuthorization()
                .Produces<List<FeedbackResponseDto>>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden);

            app.MapGet("/api/feedback/my",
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

                    var feedbacks = await db.Feedbacks
                        .Where(f => f.UserId == userId)
                        .OrderByDescending(f => f.CreatedAt)
                        .Select(f => new FeedbackResponseDto
                        {
                            FeedbackId = f.FeedbackId,
                            RequestId = f.RequestId,
                            UserId = f.UserId,
                            BorrowingExperienceRating = f.BorrowingExperienceRating,
                            EquipmentRating = f.EquipmentRating,
                            Comments = f.Comments,
                            Status = f.Status,
                            ReviewedByAdminId = f.ReviewedByAdminId,
                            ReviewedAt = f.ReviewedAt,
                            CreatedAt = f.CreatedAt
                        })
                        .ToListAsync();

                    return Results.Ok(feedbacks);
                })
                .WithName("StudentGetMyFeedback")
                .WithTags("Feedback")
                .RequireAuthorization()
                .Produces<List<FeedbackResponseDto>>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden);

            app.MapPatch("/api/feedback/{feedbackId:guid}/review",
                async (
                    Guid feedbackId,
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

                    var feedback = await db.Feedbacks
                        .FirstOrDefaultAsync(f =>
                            f.FeedbackId == feedbackId);

                    if (feedback == null)
                    {
                        return Results.NotFound(new
                        {
                            message = "Feedback not found."
                        });
                    }

                    if (feedback.Status != "Pending")
                    {
                        return Results.BadRequest(new
                        {
                            message = "Only pending feedback can be reviewed."
                        });
                    }

                    feedback.Status = "Reviewed";
                    feedback.ReviewedByAdminId = adminId;
                    feedback.ReviewedAt = DateTime.UtcNow;

                    await db.SaveChangesAsync();

                    var response = new FeedbackResponseDto
                    {
                        FeedbackId = feedback.FeedbackId,
                        RequestId = feedback.RequestId,
                        UserId = feedback.UserId,
                        BorrowingExperienceRating = feedback.BorrowingExperienceRating,
                        EquipmentRating = feedback.EquipmentRating,
                        Comments = feedback.Comments,
                        Status = feedback.Status,
                        ReviewedByAdminId = feedback.ReviewedByAdminId,
                        ReviewedAt = feedback.ReviewedAt,
                        CreatedAt = feedback.CreatedAt
                    };

                    return Results.Ok(response);
                })
                .WithName("AdminReviewFeedback")
                .WithTags("Feedback")
                .RequireAuthorization()
                .Produces<FeedbackResponseDto>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status400BadRequest)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden)
                .Produces(StatusCodes.Status404NotFound);

            return app;
        }
    }
}
