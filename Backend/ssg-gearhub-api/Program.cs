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
// CREATE FEEDBACK
// ==========================================

app.MapPost("/api/feedback",
    async (
        CreateFeedbackDto dto,
        ApplicationDbContext db,
        HttpContext context) =>
    {
        // Only Students can submit feedback
        if (!context.User.IsInRole("Student"))
        {
            return Results.Forbid();
        }

        // Get the logged-in student's ID from JWT
        var userIdValue = context.User
            .FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!Guid.TryParse(userIdValue, out var userId))
        {
            return Results.Unauthorized();
        }

        // Check if the user exists and is active
        var user = await db.Users
            .FirstOrDefaultAsync(u =>
                u.UserId == userId &&
                u.AccountStatus == "Active");

        if (user == null)
        {
            return Results.Unauthorized();
        }

        // Validate the feedback DTO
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

        // Find the student's borrowing request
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

        // Feedback is allowed only after the item is returned
        if (request.Status != "Returned")
        {
            return Results.BadRequest(new
            {
                message = "Feedback can only be submitted after the equipment has been returned."
            });
        }

        // Prevent duplicate feedback for the same request
        var alreadySubmitted = await db.Feedbacks
            .AnyAsync(f => f.RequestId == request.RequestId);

        if (alreadySubmitted)
        {
            return Results.BadRequest(new
            {
                message = "Feedback has already been submitted for this borrowing request."
            });
        }

        // Create feedback
        var feedback = new Feedback
        {
            FeedbackId = Guid.NewGuid(),
            RequestId = request.RequestId,
            UserId = userId,
            BorrowingExperienceRating =
                dto.BorrowingExperienceRating,
            EquipmentRating = dto.EquipmentRating,
            Comments = string.IsNullOrWhiteSpace(dto.Comments)
                ? null
                : dto.Comments.Trim(),
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        db.Feedbacks.Add(feedback);

        await db.SaveChangesAsync();

        // Map to response DTO
        var response = new FeedbackResponseDto
        {
            FeedbackId = feedback.FeedbackId,
            RequestId = feedback.RequestId,
            UserId = feedback.UserId,
            BorrowingExperienceRating =
                feedback.BorrowingExperienceRating,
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

// ==========================================
// ADMIN: CREATE / ASSESS PENALTY
// ==========================================

app.MapPost("/api/penalties",
    async (
        CreatePenaltyDto dto,
        ApplicationDbContext db,
        HttpContext context) =>
    {
        // Admin-only
        if (!context.User.IsInRole("Admin"))
        {
            return Results.Forbid();
        }

        // Get Admin ID from JWT
        var adminIdValue = context.User
            .FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!Guid.TryParse(adminIdValue, out var adminId))
        {
            return Results.Unauthorized();
        }

        // Validate DTO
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

        // Find borrowing request
        var request = await db.BorrowingRequests
            .FirstOrDefaultAsync(r => r.RequestId == dto.RequestId);

        if (request == null)
        {
            return Results.NotFound(new
            {
                message = "Borrowing request not found."
            });
        }

        // Penalty can only be assessed after Admin confirms return
        if (request.Status != "Returned" ||
            !request.AdminReturnConfirmed)
        {
            return Results.BadRequest(new
            {
                message = "Penalty can only be assessed after the equipment return is confirmed."
            });
        }

        // Prevent duplicate penalty for the same request
        var existingPenalty = await db.Penalties
            .AnyAsync(p => p.RequestId == request.RequestId);

        if (existingPenalty)
        {
            return Results.BadRequest(new
            {
                message = "A penalty has already been assessed for this borrowing request."
            });
        }

        // Create penalty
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

        // Get the Student's notification preferences
        var studentPreference = await db.NotificationPreferences
            .FirstOrDefaultAsync(p => p.UserId == request.UserId);

        // Default to enabled if no preference exists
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

        // Save penalty and notification together
        await db.SaveChangesAsync();

        // Map to response DTO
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

// ==========================================
// ADMIN: GET ALL PENALTIES
// ==========================================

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

// ==========================================
// ADMIN: GET ALL FEEDBACK
// ==========================================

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
                BorrowingExperienceRating =
                    f.BorrowingExperienceRating,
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

// ==========================================
// STUDENT: GET MY PENALTIES
// ==========================================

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

// ==========================================
// STUDENT: GET MY FEEDBACK
// ==========================================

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
                BorrowingExperienceRating =
                    f.BorrowingExperienceRating,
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

// ==========================================
// ADMIN: RESOLVE PENALTY
// ==========================================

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

// ==========================================
// ADMIN: REVIEW FEEDBACK
// ==========================================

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

        // Update feedback review details
        feedback.Status = "Reviewed";
        feedback.ReviewedByAdminId = adminId;
        feedback.ReviewedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();

        // Map to response DTO
        var response = new FeedbackResponseDto
        {
            FeedbackId = feedback.FeedbackId,
            RequestId = feedback.RequestId,
            UserId = feedback.UserId,
            BorrowingExperienceRating =
                feedback.BorrowingExperienceRating,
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

        // Update preference settings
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
