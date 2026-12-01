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
// USER REGISTRATION ENDPOINT
// ==========================================
app.MapPost("/api/users/register",
    async Task<IResult> (CreateUserDto dto, UserService userService) =>
    {
        // Validate registration data
        var validationResults = new List<ValidationResult>();

        bool isValid = Validator.TryValidateObject(
            dto,
            new ValidationContext(dto),
            validationResults,
            validateAllProperties: true
        );

        if (!isValid)
        {
            var errors = validationResults
                .GroupBy(x => x.MemberNames.FirstOrDefault() ?? "General")
                .ToDictionary(
                    group => group.Key,
                    group => group.Select(x => x.ErrorMessage ?? "Invalid value.")
                        .ToArray()
                );

            return Results.Json(
                new { errors },
                statusCode: StatusCodes.Status400BadRequest
            );
        }

        try
        {
            var result = await userService.RegisterStudentAsync(dto);

            return Results.Json(
                result,
                statusCode: StatusCodes.Status201Created
            );
        }
        catch (InvalidOperationException ex)
        {
            return Results.Json(
                new { message = ex.Message },
                statusCode: StatusCodes.Status409Conflict
            );
        }
    })
    .WithName("RegisterStudent")
    .WithTags("Users")
    .Produces<UserResponseDto>(StatusCodes.Status201Created)
    .Produces(StatusCodes.Status400BadRequest)
    .Produces(StatusCodes.Status409Conflict);

// ==========================================
// USER LOGIN ENDPOINT
// ==========================================

app.MapPost("/api/users/login",
    async Task<IResult> (UserLoginDto dto, UserService userService) =>
    {
        // Validate login data
        var validationResults = new List<ValidationResult>();

        bool isValid = Validator.TryValidateObject(
            dto,
            new ValidationContext(dto),
            validationResults,
            validateAllProperties: true
        );

        if (!isValid)
        {
            var errors = validationResults
                .GroupBy(x => x.MemberNames.FirstOrDefault() ?? "General")
                .ToDictionary(
                    group => group.Key,
                    group => group.Select(x => x.ErrorMessage ?? "Invalid value.")
                        .ToArray()
                );

            return Results.Json(
                new { errors },
                statusCode: StatusCodes.Status400BadRequest
            );
        }

        try
        {
            var result = await userService.LoginAsync(dto);

            return Results.Ok(result);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Results.Json(
                new { message = ex.Message },
                statusCode: StatusCodes.Status401Unauthorized
            );
        }
    })
    .WithName("LoginUser")
    .WithTags("Users")
    .Produces<UserLoginResponseDto>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status400BadRequest)
    .Produces(StatusCodes.Status401Unauthorized);

// ==========================================
// TEMPORARY MODEL DOCUMENTATION ENDPOINTS
// These expose the seven entity schemas in Swagger.
// They return empty lists and do not modify the database.
// ==========================================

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

// ==========================================
// GET CURRENT AUTHENTICATED USER
// Protected endpoint - JWT required
// ==========================================

app.MapGet("/api/users/me", (HttpContext context) =>
{
    var userId = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    var fullName = context.User.FindFirst(ClaimTypes.Name)?.Value;
    var email = context.User.FindFirst(ClaimTypes.Email)?.Value;
    var role = context.User.FindFirst(ClaimTypes.Role)?.Value;

    return Results.Ok(new
    {
        userId,
        fullName,
        email,
        role
    });
})
.WithName("GetCurrentUser")
.WithTags("Users")
.RequireAuthorization();

// ==========================================
// GET ALL EQUIPMENT
// ==========================================

app.MapGet("/api/equipment",
    async (ApplicationDbContext db) =>
    {
        var equipment = await db.Equipment
            .AsNoTracking()
            .Where(e => !e.IsDeleted)
            .ToListAsync();

        return Results.Ok(equipment);
    })
    .WithName("GetAllEquipment")
    .WithTags("Equipment")
    .Produces<List<Equipment>>(StatusCodes.Status200OK);

// ==========================================
// GET EQUIPMENT BY ID
// ==========================================

app.MapGet("/api/equipment/{id}",
    async (string id, ApplicationDbContext db) =>
    {
        var equipment = await db.Equipment
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.EquipmentId == id && !e.IsDeleted);

        if (equipment is null)
        {
            return Results.NotFound();
        }

        return Results.Ok(equipment);
    })
    .WithName("GetEquipmentById")
    .WithTags("Equipment")
    .Produces<Equipment>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status404NotFound);

// ==========================================
// CREATE EQUIPMENT
// ==========================================

app.MapPost("/api/equipment",
    async (
    ssg_gearhub_api.DTOs.Equipment.CreateEquipmentDto dto,
    ApplicationDbContext db,
    HttpContext context) =>
    {
        if (!context.User.IsInRole("Admin"))
        {
            return Results.Forbid();
        }
        // Validate DTO properties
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
                    group => group.Select(e => e.ErrorMessage ?? "Invalid value").ToArray());

            return Results.ValidationProblem(errors);
        }

        // Check if Equipment ID already exists
        var existingEquipment = await db.Equipment
            .AnyAsync(e => e.EquipmentId == dto.EquipmentId);

        if (existingEquipment)
        {
            return Results.Conflict("Equipment ID already exists.");
        }

        // Create equipment record
        var equipment = new Equipment
        {
            EquipmentId = dto.EquipmentId,
            Name = dto.Name,
            Category = dto.Category,
            Owner = dto.Owner,
            TotalStock = dto.TotalStock,
            AvailableStock = dto.TotalStock,
            Description = dto.Description,
            ImageUrl = dto.ImageUrl,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        db.Equipment.Add(equipment);
        await db.SaveChangesAsync();

        return Results.Created(
            $"/api/equipment/{equipment.EquipmentId}",
            equipment);
    })
    .WithName("CreateEquipment")
    .WithTags("Equipment")
    .RequireAuthorization()
    .Produces<Equipment>(StatusCodes.Status201Created)
    .Produces(StatusCodes.Status400BadRequest)
    .Produces(StatusCodes.Status403Forbidden)
    .Produces(StatusCodes.Status409Conflict);

// ==========================================
// UPDATE EQUIPMENT
// ==========================================

app.MapPut("/api/equipment/{id}",
    async (
        string id,
        UpdateEquipmentDto dto,
        ApplicationDbContext db,
        HttpContext context) =>
    {
        // Admin authorization
        if (!context.User.IsInRole("Admin"))
        {
            return Results.Forbid();
        }

        // Validate DTO properties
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

        // Find equipment
        var equipment = await db.Equipment
            .FirstOrDefaultAsync(e => e.EquipmentId == id);

        if (equipment is null || equipment.IsDeleted)
        {
            return Results.NotFound();
        }

        // Calculate how many units are currently borrowed
        var borrowedQuantity =
            equipment.TotalStock - equipment.AvailableStock;

        // Prevent total stock from going below borrowed quantity
        if (dto.TotalStock < borrowedQuantity)
        {
            return Results.BadRequest(
                "Total stock cannot be less than the equipment currently borrowed.");
        }

        // Update equipment details
        equipment.Name = dto.Name;
        equipment.Category = dto.Category;
        equipment.Owner = dto.Owner;
        equipment.Description = dto.Description;
        equipment.ImageUrl = dto.ImageUrl;

        // Update stock while preserving borrowed quantity
        equipment.TotalStock = dto.TotalStock;
        equipment.AvailableStock =
            dto.TotalStock - borrowedQuantity;

        equipment.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();

        return Results.Ok(equipment);
    })
    .WithName("UpdateEquipment")
    .WithTags("Equipment")
    .RequireAuthorization()
    .Produces<Equipment>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status400BadRequest)
    .Produces(StatusCodes.Status401Unauthorized)
    .Produces(StatusCodes.Status403Forbidden)
    .Produces(StatusCodes.Status404NotFound);

app.MapPatch("/api/equipment/{id}/archive", async (string id, ApplicationDbContext db) =>
{
    var equipment = await db.Equipment
        .FirstOrDefaultAsync(e => e.EquipmentId == id && !e.IsDeleted);

    if (equipment == null)
    {
        return Results.NotFound(new
        {
            message = "Equipment not found."
        });
    }

    equipment.IsDeleted = true;
    equipment.UpdatedAt = DateTime.UtcNow;

    await db.SaveChangesAsync();

    return Results.Ok(new
    {
        message = "Equipment archived successfully."
    });
});

// ==========================================
// CREATE BORROWING REQUEST
// ==========================================

app.MapPost("/api/borrowing-requests",
    async (
        CreateBorrowingRequestDto dto,
        ApplicationDbContext db,
        HttpContext context) =>
    {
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

        // Validate the request DTO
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

        // Require agreement acceptance
        if (!dto.AgreementAccepted)
        {
            return Results.BadRequest(new
            {
                message = "You must accept the borrowing agreement."
            });
        }

        // Validate dates
        if (dto.IntendedBorrowingDate < DateOnly.FromDateTime(DateTime.UtcNow))
        {
            return Results.BadRequest(new
            {
                message = "Borrowing date cannot be in the past."
            });
        }

        if (dto.ExpectedReturnDate <= dto.IntendedBorrowingDate)
        {
            return Results.BadRequest(new
            {
                message = "Expected return date must be after borrowing date."
            });
        }

        // Find equipment that is not archived
        var equipment = await db.Equipment
            .FirstOrDefaultAsync(e =>
                e.EquipmentId == dto.EquipmentId &&
                !e.IsDeleted);

        if (equipment == null)
        {
            return Results.NotFound(new
            {
                message = "Equipment not found or is archived."
            });
        }

        // Check available stock
        if (dto.Quantity > equipment.AvailableStock)
        {
            return Results.BadRequest(new
            {
                message = "Requested quantity exceeds available stock.",
                availableStock = equipment.AvailableStock
            });
        }

        // Create borrowing request
        var request = new BorrowingRequest
        {
            RequestId = Guid.NewGuid().ToString(),
            UserId = userId,
            EquipmentId = equipment.EquipmentId,
            Quantity = dto.Quantity,
            IntendedBorrowingDate = dto.IntendedBorrowingDate,
            ExpectedReturnDate = dto.ExpectedReturnDate,
            Purpose = dto.Purpose.Trim(),
            Status = "Pending",
            AgreementAccepted = true,
            AgreementAcceptedAt = DateTime.UtcNow,
            SubmittedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        // Add the borrowing request
        db.BorrowingRequests.Add(request);

        // Get active Admin users
        var adminUserIds = await db.Users
            .Where(u =>
                u.Role == "Admin" &&
                u.AccountStatus == "Active")
            .Select(u => u.UserId)
            .ToListAsync();

        // Get notification preferences of the Admin users
        var adminPreferences = await db.NotificationPreferences
            .Where(p => adminUserIds.Contains(p.UserId))
            .ToListAsync();

        // Create notifications for Admins who enabled request notifications
        foreach (var adminUserId in adminUserIds)
        {
            var preference = adminPreferences
                .FirstOrDefault(p => p.UserId == adminUserId);

            // If no preference exists, default to enabled
            var notifyRequests = preference?.NotifyRequests ?? true;

            if (notifyRequests)
            {
                db.Notifications.Add(new Notification
                {
                    NotificationId = Guid.NewGuid(),
                    UserId = adminUserId,
                    NotificationType = "BorrowingRequest",
                    Title = "New borrowing request",
                    Message = $"{user.FullName} submitted a borrowing request for {equipment.Name}.",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                });
            }
        }

        // Save request and notifications together
        await db.SaveChangesAsync();

        return Results.Created(
            $"/api/borrowing-requests/{request.RequestId}",
            request);
    })
    .WithName("CreateBorrowingRequest")
    .WithTags("Borrowing Requests")
    .RequireAuthorization()
    .Produces<BorrowingRequest>(StatusCodes.Status201Created)
    .Produces(StatusCodes.Status400BadRequest)
    .Produces(StatusCodes.Status401Unauthorized)
    .Produces(StatusCodes.Status403Forbidden)
    .Produces(StatusCodes.Status404NotFound);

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
// GET MY BORROWING REQUESTS
// ==========================================

app.MapGet("/api/borrowing-requests/my",
    async (
        ApplicationDbContext db,
        HttpContext context) =>
    {
        // Get the logged-in student's ID from JWT
        var userIdValue = context.User
            .FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!Guid.TryParse(userIdValue, out var userId))
        {
            return Results.Unauthorized();
        }

        // Get only the borrowing requests of this user
        var requests = await db.BorrowingRequests
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.SubmittedAt)
            .ToListAsync();

        return Results.Ok(requests);
    })
    .WithName("GetMyBorrowingRequests")
    .WithTags("Borrowing Requests")
    .RequireAuthorization()
    .Produces<List<BorrowingRequest>>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status401Unauthorized);

// ==========================================
// ADMIN: GET ALL BORROWING REQUESTS
// ==========================================

app.MapGet("/api/borrowing-requests/admin/all",
    async (
        ApplicationDbContext db,
        HttpContext context) =>
    {
        // Check if the logged-in user is an admin
        if (!context.User.IsInRole("Admin"))
        {
            return Results.Forbid();
        }

        // Get all borrowing requests
        var requests = await db.BorrowingRequests
            .OrderByDescending(r => r.SubmittedAt)
            .ToListAsync();

        return Results.Ok(requests);
    })
    .WithName("AdminGetAllBorrowingRequests")
    .WithTags("Borrowing Requests")
    .RequireAuthorization()
    .Produces<List<BorrowingRequest>>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status403Forbidden)
    .Produces(StatusCodes.Status401Unauthorized);

// ==========================================
// ADMIN: REJECT BORROWING REQUEST
// ==========================================

app.MapPatch("/api/borrowing-requests/{requestId}/reject",
    async (
        string requestId,
        RejectBorrowingRequestDto dto,
        ApplicationDbContext db,
        HttpContext context) =>
    {
        // Check admin role
        if (!context.User.IsInRole("Admin"))
        {
            return Results.Forbid();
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
            .FirstOrDefaultAsync(r => r.RequestId == requestId);

        if (request == null)
        {
            return Results.NotFound(new
            {
                message = "Borrowing request not found."
            });
        }

        // Only Pending requests can be rejected
        if (request.Status != "Pending")
        {
            return Results.BadRequest(new
            {
                message = "Only pending requests can be rejected."
            });
        }

        // Get admin ID from JWT
        var adminIdValue = context.User
            .FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!Guid.TryParse(adminIdValue, out var adminId))
        {
            return Results.Unauthorized();
        }

        // Update request
        request.Status = "Rejected";
        request.RejectionReason = dto.RejectionReason.Trim();
        request.ReviewedByAdminId = adminId;
        request.ReviewedAt = DateTime.UtcNow;
        request.UpdatedAt = DateTime.UtcNow;

        // Get the Student's notification preferences
        var studentPreference = await db.NotificationPreferences
            .FirstOrDefaultAsync(p => p.UserId == request.UserId);

        // Default to enabled if no preference exists
        var notifyRequests = studentPreference?.NotifyRequests ?? true;

        if (notifyRequests)
        {
            var equipment = await db.Equipment
                .FirstOrDefaultAsync(e => e.EquipmentId == request.EquipmentId);

            var equipmentName = equipment?.Name ?? request.EquipmentId;

            db.Notifications.Add(new Notification
            {
                NotificationId = Guid.NewGuid(),
                UserId = request.UserId,
                NotificationType = "BorrowingRequest",
                Title = "Borrowing request rejected",
                Message = $"Your borrowing request for {equipmentName} was rejected. Reason: {request.RejectionReason}",
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            });
        }

        // Save request and notification together
        await db.SaveChangesAsync();

        return Results.Ok(request);

    })
    .WithName("AdminRejectBorrowingRequest")
    .WithTags("Borrowing Requests")
    .RequireAuthorization()
    .Produces<BorrowingRequest>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status400BadRequest)
    .Produces(StatusCodes.Status401Unauthorized)
    .Produces(StatusCodes.Status403Forbidden)
    .Produces(StatusCodes.Status404NotFound);


 // ==========================================
 // ADMIN: APPROVE BORROWING REQUEST
 // ==========================================

app.MapPatch("/api/borrowing-requests/{requestId}/approve",
    async (
        string requestId,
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

        await using var transaction =
            await db.Database.BeginTransactionAsync(
                IsolationLevel.Serializable);

        var request = await db.BorrowingRequests
            .FirstOrDefaultAsync(r => r.RequestId == requestId);

        if (request == null)
        {
            await transaction.RollbackAsync();

            return Results.NotFound(new
            {
                message = "Borrowing request not found."
            });
        }

        if (request.Status != "Pending")
        {
            await transaction.RollbackAsync();

            return Results.BadRequest(new
            {
                message = "Only pending requests can be approved."
            });
        }

        var equipment = await db.Equipment
            .FirstOrDefaultAsync(e =>
                e.EquipmentId == request.EquipmentId &&
                !e.IsDeleted);

        if (equipment == null)
        {
            await transaction.RollbackAsync();

            return Results.BadRequest(new
            {
                message = "Equipment is unavailable or archived."
            });
        }

        if (request.Quantity > equipment.AvailableStock)
        {
            await transaction.RollbackAsync();

            return Results.BadRequest(new
            {
                message = "Insufficient available stock.",
                availableStock = equipment.AvailableStock
            });
        }

        equipment.AvailableStock -= request.Quantity;
        equipment.UpdatedAt = DateTime.UtcNow;

        request.Status = "Approved";
        request.ReviewedByAdminId = adminId;
        request.ReviewedAt = DateTime.UtcNow;
        request.UpdatedAt = DateTime.UtcNow;

        // Get the Student's notification preferences
        var studentPreference = await db.NotificationPreferences
            .FirstOrDefaultAsync(p => p.UserId == request.UserId);

        // Default to enabled if no preference exists
        var notifyRequests = studentPreference?.NotifyRequests ?? true;

        if (notifyRequests)
        {
            db.Notifications.Add(new Notification
            {
                NotificationId = Guid.NewGuid(),
                UserId = request.UserId,
                NotificationType = "BorrowingRequest",
                Title = "Borrowing request approved",
                Message = $"Your borrowing request for {equipment.Name} has been approved.",
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            });
        }

        // Save approval and notification together
        await db.SaveChangesAsync();
        await transaction.CommitAsync();

        return Results.Ok(request);
    })
    .WithName("AdminApproveBorrowingRequest")
    .WithTags("Borrowing Requests")
    .RequireAuthorization()
    .Produces<BorrowingRequest>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status400BadRequest)
    .Produces(StatusCodes.Status401Unauthorized)
    .Produces(StatusCodes.Status403Forbidden)
    .Produces(StatusCodes.Status404NotFound);


// ==========================================
// ADMIN: RECORD EQUIPMENT HANDOVER
// ==========================================

app.MapPatch("/api/borrowing-requests/{requestId}/release",
    async (
        string requestId,
        ApplicationDbContext db,
        HttpContext context) =>
    {
        // Check admin role
        if (!context.User.IsInRole("Admin"))
        {
            return Results.Forbid();
        }

        // Find borrowing request
        var request = await db.BorrowingRequests
            .FirstOrDefaultAsync(r => r.RequestId == requestId);

        if (request == null)
        {
            return Results.NotFound(new
            {
                message = "Borrowing request not found."
            });
        }

        // Only Approved requests can be released
        if (request.Status != "Approved")
        {
            return Results.BadRequest(new
            {
                message = "Only approved requests can be released."
            });
        }

        // Prevent duplicate handover
        if (request.PhysicalHandoverRecorded)
        {
            return Results.BadRequest(new
            {
                message = "Equipment handover has already been recorded."
            });
        }

        // Get admin ID from JWT
        var adminIdValue = context.User
            .FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!Guid.TryParse(adminIdValue, out var adminId))
        {
            return Results.Unauthorized();
        }

        // Record physical handover
        request.PhysicalHandoverRecorded = true;
        request.ReleasedByAdminId = adminId;
        request.ReleasedAt = DateTime.UtcNow;
        request.Status = "Borrowed";
        request.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();

        return Results.Ok(request);
    })
    .WithName("AdminRecordEquipmentHandover")
    .WithTags("Borrowing Requests")
    .RequireAuthorization()
    .Produces<BorrowingRequest>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status400BadRequest)
    .Produces(StatusCodes.Status401Unauthorized)
    .Produces(StatusCodes.Status403Forbidden)
    .Produces(StatusCodes.Status404NotFound);

// ==========================================
// STUDENT: REQUEST EQUIPMENT RETURN
// ==========================================

app.MapPatch("/api/borrowing-requests/{requestId}/return-request",
    async (
        string requestId,
        ApplicationDbContext db,
        HttpContext context) =>
    {
        // Only students can request equipment return
        if (!context.User.IsInRole("Student"))
        {
            return Results.Forbid();
        }

        // Get logged-in student's ID from JWT
        var userIdValue = context.User
            .FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!Guid.TryParse(userIdValue, out var userId))
        {
            return Results.Unauthorized();
        }

        // Find this student's borrowing request
        var request = await db.BorrowingRequests
            .FirstOrDefaultAsync(r =>
                r.RequestId == requestId &&
                r.UserId == userId);

        if (request == null)
        {
            return Results.NotFound(new
            {
                message = "Borrowing request not found."
            });
        }

        // Only Borrowed requests can be returned
        if (request.Status != "Borrowed")
        {
            return Results.BadRequest(new
            {
                message = "Only borrowed equipment can be returned."
            });
        }

        // Confirm physical handover was recorded
        if (!request.PhysicalHandoverRecorded)
        {
            return Results.BadRequest(new
            {
                message = "Equipment handover has not been recorded."
            });
        }

        // Record return request
        request.ReturnRequestedAt = DateTime.UtcNow;
        request.Status = "Return Requested";
        request.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();

        return Results.Ok(request);
    })
    .WithName("StudentRequestEquipmentReturn")
    .WithTags("Borrowing Requests")
    .RequireAuthorization()
    .Produces<BorrowingRequest>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status400BadRequest)
    .Produces(StatusCodes.Status401Unauthorized)
    .Produces(StatusCodes.Status403Forbidden)
    .Produces(StatusCodes.Status404NotFound);


app.MapPatch("/api/borrowing-requests/{requestId}/confirm-return",
    async (string requestId, ConfirmReturnDto dto, ApplicationDbContext db, HttpContext context) =>
    {
        if (!context.User.IsInRole("Admin"))
        {
            return Results.Forbid();
        }

        var adminIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!Guid.TryParse(adminIdValue, out var adminId))
        {
            return Results.Unauthorized();
        }

        var validationResults = new List<ValidationResult>();
        var validationContext = new ValidationContext(dto);

        if (!Validator.TryValidateObject(dto, validationContext, validationResults, true))
        {
            return Results.ValidationProblem(
                validationResults
                    .GroupBy(v => v.MemberNames.FirstOrDefault() ?? "")
                    .ToDictionary(
                        g => g.Key,
                        g => g.Select(v => v.ErrorMessage ?? "Invalid value").ToArray()
                    )
            );
        }

        var request = await db.BorrowingRequests
            .FirstOrDefaultAsync(r => r.RequestId == requestId);

        if (request == null)
        {
            return Results.NotFound(new { message = "Borrowing request not found." });
        }

        if (request.Status != "Return Requested")
        {
            return Results.BadRequest(new
            {
                message = "Only borrowing requests with status 'Return Requested' can be confirmed."
            });
        }

        if (request.AdminReturnConfirmed)
        {
            return Results.BadRequest(new
            {
                message = "The return has already been confirmed."
            });
        }

        var equipment = await db.Equipment
            .FirstOrDefaultAsync(e =>
                e.EquipmentId == request.EquipmentId &&
                !e.IsDeleted);

        if (equipment == null)
        {
            return Results.NotFound(new { message = "Equipment not found or archived." });
        }

        if (equipment.AvailableStock + request.Quantity > equipment.TotalStock)
        {
            return Results.BadRequest(new
            {
                message = "Returning this equipment would exceed the total stock."
            });
        }

        equipment.AvailableStock += request.Quantity;
        equipment.UpdatedAt = DateTime.UtcNow;

        request.AdminReturnConfirmed = true;
        request.ReturnCondition = dto.ReturnCondition.Trim();
        request.InspectionNotes = dto.InspectionNotes?.Trim();
        request.ReceivedByAdminId = adminId;
        request.ReturnedAt = DateTime.UtcNow;
        request.ActualReturnDate = DateOnly.FromDateTime(DateTime.UtcNow);
        request.Status = "Returned";
        request.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();

        return Results.Ok(request);
    })
    .WithName("ConfirmBorrowingRequestReturn")
    .WithTags("Borrowing Requests")
    .RequireAuthorization()
    .Produces<BorrowingRequest>(StatusCodes.Status200OK)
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
