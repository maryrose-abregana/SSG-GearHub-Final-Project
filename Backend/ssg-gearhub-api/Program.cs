using System.ComponentModel.DataAnnotations;
using ssg_gearhub_api.DTOs.Users;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.Models;
using ssg_gearhub_api.Services.Users;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.OpenApi.Models;
using System.Security.Claims;
using ssg_gearhub_api.DTOs.Equipment;
using ssg_gearhub_api.DTOs.BorrowingRequests;
using System.Data;
using ssg_gearhub_api.DTOs.Penalties;
using ssg_gearhub_api.DTOs.Feedback;
using ssg_gearhub_api.DTOs.Notifications;
using ssg_gearhub_api.Services;
using ssg_gearhub_api.Endpoints;

var builder = WebApplication.CreateBuilder(args);

// ==========================================
// JWT AUTHENTICATION CONFIGURATION
// ==========================================

var jwtSettings = builder.Configuration.GetSection("Jwt");

var secretKey = jwtSettings["SecretKey"]
    ?? throw new InvalidOperationException(
        "JWT Secret Key is missing from configuration."
    );



var key = Encoding.UTF8.GetBytes(secretKey);

builder.Services.AddAuthentication(
    JwtBearerDefaults.AuthenticationScheme
)
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = jwtSettings["Issuer"],

        ValidateAudience = true,
        ValidAudience = jwtSettings["Audience"],

        ValidateLifetime = true,

        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),

        ClockSkew = TimeSpan.Zero
    };
});

// Authorization service
builder.Services.AddAuthorization();

// Password hashing service
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();

// Database connection
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddHostedService<ReturnReminderService>();

// User service
builder.Services.AddScoped<UserService>();

builder.Services.AddControllers();

// Swagger configuration
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    // Define JWT Bearer Authentication
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT token here."
    });

    // Apply JWT authentication to protected endpoints
    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});


var app = builder.Build();


// Swagger UI
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// ==========================================
// AUTHENTICATION AND AUTHORIZATION MIDDLEWARE
// ==========================================
app.UseAuthentication();
app.UseAuthorization();

// ==========================================
// USER ENDPOINTS
// ==========================================
app.MapUserEndpoints();

// ==========================================
// MODEL SCHEMA ENDPOINTS
// ==========================================
app.MapModelSchemaEndpoints();

// ==========================================
// GET CURRENT AUTHENTICATED USER
// Protected endpoint - JWT required
// ==========================================


// ==========================================
// EQUIPMENT ENDPOINTS
// ==========================================
app.MapEquipmentEndpoints();

// ==========================================
// BORROWING REQUEST ENDPOINTS
// ==========================================
app.MapBorrowingRequestEndpoints();

// ==========================================
// FEEDBACK ENDPOINTS
// ==========================================
app.MapFeedbackEndpoints();

// ==========================================
// PENALTIES ENDPOINTS
// ==========================================
app.MapPenaltyEndpoints();

// ==========================================
// STUDENT: GET MY NOTIFICATIONS
// ==========================================

app.MapGet("/api/notifications/my",
    async (
        ApplicationDbContext db,
        HttpContext context) =>
    {
        if (!context.User.IsInRole("Student") &&
            !context.User.IsInRole("Admin"))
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

// ==========================================
// STUDENT: MARK NOTIFICATION AS READ
// ==========================================

app.MapPatch("/api/notifications/{notificationId:guid}/read",
    async (
        Guid notificationId,
        ApplicationDbContext db,
        HttpContext context) =>
    {
        if (!context.User.IsInRole("Student") &&
            !context.User.IsInRole("Admin"))
        {
            return Results.Forbid();
        }

        var userIdValue = context.User
            .FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!Guid.TryParse(userIdValue, out var userId))
        {
            return Results.Unauthorized();
        }

        // Find notification owned by the logged-in student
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

        // Mark as read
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

// ==========================================
// STUDENT: GET MY NOTIFICATION PREFERENCES
// ==========================================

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

        // Find the student's preferences
        var preference = await db.NotificationPreferences
            .FirstOrDefaultAsync(p => p.UserId == userId);

        // Create default preferences if none exist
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

// ==========================================
// STUDENT: UPDATE MY NOTIFICATION PREFERENCES
// ==========================================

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

        // Find existing preferences
        var preference = await db.NotificationPreferences
            .FirstOrDefaultAsync(p => p.UserId == userId);

        // Create default preferences if none exist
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

app.MapControllers();
app.Run();
