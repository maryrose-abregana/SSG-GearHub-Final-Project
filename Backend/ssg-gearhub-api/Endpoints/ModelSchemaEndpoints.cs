using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Endpoints
{
    public static class ModelSchemaEndpoints
    {
        public static IEndpointRouteBuilder MapModelSchemaEndpoints(
            this IEndpointRouteBuilder app)
        {
            app.MapGet("/api/model-schemas/users",
                () => Array.Empty<User>())
                .WithName("GetUserSchema")
                .WithTags("Model Schemas");

            app.MapGet("/api/model-schemas/equipment",
                () => Array.Empty<Equipment>())
                .WithName("GetEquipmentSchema")
                .WithTags("Model Schemas");

            app.MapGet("/api/model-schemas/borrowing-requests",
                () => Array.Empty<BorrowingRequest>())
                .WithName("GetBorrowingRequestSchema")
                .WithTags("Model Schemas");

            app.MapGet("/api/model-schemas/penalties",
                () => Array.Empty<Penalty>())
                .WithName("GetPenaltySchema")
                .WithTags("Model Schemas");

            app.MapGet("/api/model-schemas/feedback",
                () => Array.Empty<Feedback>())
                .WithName("GetFeedbackSchema")
                .WithTags("Model Schemas");

            app.MapGet("/api/model-schemas/notifications",
                () => Array.Empty<Notification>())
                .WithName("GetNotificationSchema")
                .WithTags("Model Schemas");

            app.MapGet("/api/model-schemas/notification-preferences",
                () => Array.Empty<NotificationPreference>())
                .WithName("GetNotificationPreferenceSchema")
                .WithTags("Model Schemas");

            return app;
        }
    }
}
