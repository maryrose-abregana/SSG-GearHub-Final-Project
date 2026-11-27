using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.Models;

namespace ssg_gearhub_api.Services
{
    public class ReturnReminderService : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<ReturnReminderService> _logger;

        public ReturnReminderService(
            IServiceScopeFactory scopeFactory,
            ILogger<ReturnReminderService> logger)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(
            CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await CreateReturnRemindersAsync(stoppingToken);
                }
                catch (Exception ex)
                {
                    _logger.LogError(
                        ex,
                        "Error while creating return reminder notifications.");
                }

                // Check every hour
                try
                {
                    await Task.Delay(
                        TimeSpan.FromHours(1),
                        stoppingToken);
                }
                catch (OperationCanceledException)
                {
                    break;
                }
            }
        }

        private async Task CreateReturnRemindersAsync(
            CancellationToken cancellationToken)
        {
            using var scope = _scopeFactory.CreateScope();

            var db = scope.ServiceProvider
                .GetRequiredService<ApplicationDbContext>();

            // Get the current date in Philippines time (UTC+8)
            var philippinesTime =
                TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                    DateTime.UtcNow,
                    "Singapore Standard Time");

            var today = DateOnly.FromDateTime(philippinesTime);
            var tomorrow = today.AddDays(1);

            _logger.LogInformation(
                "Return reminder check started. Philippines date: {Today}. Checking due date: {Tomorrow}.",
                today,
                tomorrow);

            // Find borrowed requests due tomorrow
            var requests = await db.BorrowingRequests
                .Where(r =>
                    r.Status == "Borrowed" &&
                    r.ExpectedReturnDate == tomorrow)
                .ToListAsync(cancellationToken);

            _logger.LogInformation(
                "Found {RequestCount} borrowed request(s) due on {Tomorrow}.",
                requests.Count,
                tomorrow);

            var createdCount = 0;

            foreach (var request in requests)
            {
                _logger.LogInformation(
                    "Checking reminder for request {RequestId}, user {UserId}.",
                    request.RequestId,
                    request.UserId);

                var preference = await db.NotificationPreferences
                    .FirstOrDefaultAsync(
                        p => p.UserId == request.UserId,
                        cancellationToken);

                // Default NotifyReminders to true if no preference exists
                if (preference != null &&
                    !preference.NotifyReminders)
                {
                    _logger.LogInformation(
                        "Skipping request {RequestId}: NotifyReminders is disabled.",
                        request.RequestId);

                    continue;
                }

                var message =
                    $"Reminder: your borrowing request {request.RequestId} " +
                    $"is due on {request.ExpectedReturnDate:yyyy-MM-dd}.";

                // Prevent duplicate reminders for this request
                
                var existingReminderMessages = await db.Notifications
                    .Where(n =>
                        n.UserId == request.UserId &&
                        n.NotificationType == "ReturnReminder")
                    .Select(n => n.Message)
                    .ToListAsync(cancellationToken);

                // Compare messages in C# memory, not in SQL Server
                var alreadyExists = existingReminderMessages
                    .Any(existingMessage => existingMessage == message);


                if (alreadyExists)
                {
                    _logger.LogInformation(
                        "Skipping request {RequestId}: reminder already exists.",
                        request.RequestId);

                    continue;
                }

                db.Notifications.Add(new Notification
                {
                    NotificationId = Guid.NewGuid(),
                    UserId = request.UserId,
                    NotificationType = "ReturnReminder",
                    Title = "Equipment return reminder",
                    Message = message,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                });

                createdCount++;

                _logger.LogInformation(
                    "Reminder queued for request {RequestId}.",
                    request.RequestId);
            }

            await db.SaveChangesAsync(cancellationToken);

            _logger.LogInformation(
                "Return reminder check completed. Created {CreatedCount} reminder(s).",
                createdCount);
        }
    }
}
