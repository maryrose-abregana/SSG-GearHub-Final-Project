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
using System.Threading.RateLimiting;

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
    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = async context =>
        {
            try
            {
                var db = context.HttpContext.RequestServices
                    .GetRequiredService<ApplicationDbContext>();

                var userIdValue = context.Principal?
                    .FindFirst(ClaimTypes.NameIdentifier)?.Value;

                if (!Guid.TryParse(userIdValue, out var userId))
                {
                    context.Fail("Invalid user identifier.");
                    return;
                }

                var accountStatus = await db.Users
                    .AsNoTracking()
                    .Where(u => u.UserId == userId)
                    .Select(u => u.AccountStatus)
                    .FirstOrDefaultAsync();

                if (accountStatus != "Active")
                {
                    context.Fail("Account is not active.");
                }
            }
            catch (Exception ex)
            {
                var logger = context.HttpContext.RequestServices
                    .GetRequiredService<ILoggerFactory>()
                    .CreateLogger("JwtBearerAccountStatus");

                logger.LogWarning(ex, "Unable to validate the account status for the authenticated user.");
                context.Fail("Account status could not be validated.");
            }
        }
    };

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

// CORS configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
            .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
            .AllowAnyHeader();
    });
});

// Public endpoint rate limiting
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddPolicy("LoginPolicy", context =>
    {
        var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";

        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: clientIp,
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                AutoReplenishment = true
            });
    });

    options.AddPolicy("RegistrationPolicy", context =>
    {
        var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";

        return RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: clientIp,
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0,
                AutoReplenishment = true
            });
    });
});

// Password hashing service
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();

// Database connection
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddHostedService<ReturnReminderService>();

// User service
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<BorrowingRequestReleaseService>();
builder.Services.AddScoped<BorrowingRequestQrService>();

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
app.UseCors("FrontendPolicy");
app.UseRateLimiter();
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
app.MapBorrowingRequestQrEndpoints();

// ==========================================
// FEEDBACK ENDPOINTS
// ==========================================
app.MapFeedbackEndpoints();

// ==========================================
// PENALTIES ENDPOINTS
// ==========================================
app.MapPenaltyEndpoints();

// ==========================================
// NOTIFICATION ENDPOINTS
// ==========================================
app.MapNotificationEndpoints();

// ==========================================
// NOTIFICATION PREFERENCE ENDPOINTS
// ==========================================
app.MapNotificationPreferenceEndpoints();

app.MapControllers();
app.Run();
