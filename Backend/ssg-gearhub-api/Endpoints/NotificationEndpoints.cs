using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.DTOs.Notifications;

namespace ssg_gearhub_api.Endpoints
{
    public static class NotificationEndpoints
    {
        public static IEndpointRouteBuilder MapNotificationEndpoints(
            this IEndpointRouteBuilder app)
        {
            app.MapGet("/api/notifications/my",
                async (
                    ApplicationDbContext db,
                    HttpContext context) =>
                {
                    if (!context.User.IsInRole("Student") &&
                        !context.User.IsInRole("Admin") &&
                        !context.User.IsInRole("SSGStaff"))
                    {
                        return Results.Forbid();
                    }

                    var userIdValue = context.User
                        .FindFirst(ClaimTypes.NameIdentifier)?.Value;

                    if (!Guid.TryParse(userIdValue, out var userId))
                    {
                        return Results.Unauthorized();
                    }

                    var notifications = await db.Notifications
                        .Where(n => n.UserId == userId)
                        .OrderByDescending(n => n.CreatedAt)
                        .Select(n => new NotificationResponseDto
                        {
                            NotificationId = n.NotificationId,
                            UserId = n.UserId,
                            NotificationType = n.NotificationType,
                            Title = n.Title,
                            Message = n.Message,
                            IsRead = n.IsRead,
                            CreatedAt = n.CreatedAt
                        })
                        .ToListAsync();

                    return Results.Ok(notifications);
                })
                .WithName("StudentGetMyNotifications")
                .WithTags("Notifications")
                .RequireAuthorization()
                .Produces<List<NotificationResponseDto>>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden);

            app.MapPatch("/api/notifications/{notificationId:guid}/read",
                async (
                    Guid notificationId,
                    ApplicationDbContext db,
                    HttpContext context) =>
                {
                    if (!context.User.IsInRole("Student") &&
                        !context.User.IsInRole("Admin") &&
                        !context.User.IsInRole("SSGStaff"))
                    {
                        return Results.Forbid();
                    }

                    var userIdValue = context.User
                        .FindFirst(ClaimTypes.NameIdentifier)?.Value;

                    if (!Guid.TryParse(userIdValue, out var userId))
                    {
                        return Results.Unauthorized();
                    }

                    var notification = await db.Notifications
                        .FirstOrDefaultAsync(n =>
                            n.NotificationId == notificationId &&
                            n.UserId == userId);

                    if (notification == null)
                    {
                        return Results.NotFound(new
                        {
                            message = "Notification not found."
                        });
                    }

                    notification.IsRead = true;

                    await db.SaveChangesAsync();

                    var response = new NotificationResponseDto
                    {
                        NotificationId = notification.NotificationId,
                        UserId = notification.UserId,
                        NotificationType = notification.NotificationType,
                        Title = notification.Title,
                        Message = notification.Message,
                        IsRead = notification.IsRead,
                        CreatedAt = notification.CreatedAt
                    };

                    return Results.Ok(response);
                })
                .WithName("StudentMarkNotificationAsRead")
                .WithTags("Notifications")
                .RequireAuthorization()
                .Produces<NotificationResponseDto>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden)
                .Produces(StatusCodes.Status404NotFound);

            return app;
        }
    }
}
