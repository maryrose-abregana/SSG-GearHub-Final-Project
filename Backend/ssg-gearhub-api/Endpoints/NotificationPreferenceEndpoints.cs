using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.DTOs.Notifications;
using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Endpoints
{
    public static class NotificationPreferenceEndpoints
    {
        public static IEndpointRouteBuilder MapNotificationPreferenceEndpoints(
            this IEndpointRouteBuilder app)
        {
            app.MapGet("/api/notification-preferences/my",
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

                    var preference = await db.NotificationPreferences
                        .FirstOrDefaultAsync(p => p.UserId == userId);

                    if (preference == null)
                    {
                        preference = new NotificationPreference
                        {
                            PreferenceId = Guid.NewGuid(),
                            UserId = userId,
                            NotifyRequests = true,
                            NotifyReminders = true,
                            NotifyPenalties = true
                        };

                        db.NotificationPreferences.Add(preference);

                        await db.SaveChangesAsync();
                    }

                    var response = new NotificationPreferenceResponseDto
                    {
                        PreferenceId = preference.PreferenceId,
                        UserId = preference.UserId,
                        NotifyRequests = preference.NotifyRequests,
                        NotifyReminders = preference.NotifyReminders,
                        NotifyPenalties = preference.NotifyPenalties
                    };

                    return Results.Ok(response);
                })
                .WithName("StudentGetMyNotificationPreferences")
                .WithTags("Notification Preferences")
                .RequireAuthorization()
                .Produces<NotificationPreferenceResponseDto>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden);

            app.MapPut("/api/notification-preferences/my",
                async (
                    UpdateNotificationPreferenceDto dto,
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

                    var preference = await db.NotificationPreferences
                        .FirstOrDefaultAsync(p => p.UserId == userId);

                    if (preference == null)
                    {
                        preference = new NotificationPreference
                        {
                            PreferenceId = Guid.NewGuid(),
                            UserId = userId
                        };

                        db.NotificationPreferences.Add(preference);
                    }

                    preference.NotifyRequests = dto.NotifyRequests;
                    preference.NotifyReminders = dto.NotifyReminders;
                    preference.NotifyPenalties = dto.NotifyPenalties;

                    await db.SaveChangesAsync();

                    var response = new NotificationPreferenceResponseDto
                    {
                        PreferenceId = preference.PreferenceId,
                        UserId = preference.UserId,
                        NotifyRequests = preference.NotifyRequests,
                        NotifyReminders = preference.NotifyReminders,
                        NotifyPenalties = preference.NotifyPenalties
                    };

                    return Results.Ok(response);
                })
                .WithName("StudentUpdateMyNotificationPreferences")
                .WithTags("Notification Preferences")
                .RequireAuthorization()
                .Produces<NotificationPreferenceResponseDto>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden);

            return app;
        }
    }
}
