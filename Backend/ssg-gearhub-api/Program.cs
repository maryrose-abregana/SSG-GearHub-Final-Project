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
// User service
builder.Services.AddScoped<UserService>();

builder.Services.AddControllers();

// Swagger configuration
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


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

app.MapControllers();
app.Run();
