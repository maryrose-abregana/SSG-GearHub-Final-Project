using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using ssg_gearhub_api.Data;
using ssg_gearhub_api.DTOs.Users;
using ssg_gearhub_api.Services.Users;

namespace ssg_gearhub_api.Endpoints
{
    public static class UserEndpoints
    {
        public static IEndpointRouteBuilder MapUserEndpoints(
            this IEndpointRouteBuilder app)
        {
            // STUDENT REGISTRATION
            app.MapPost("/api/users/register",
                async Task<IResult> (CreateUserDto dto, UserService userService) =>
                {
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
                .RequireRateLimiting("RegistrationPolicy")
                .Produces<UserResponseDto>(StatusCodes.Status201Created)
                .Produces(StatusCodes.Status400BadRequest)
                .Produces(StatusCodes.Status409Conflict)
                .Produces(StatusCodes.Status429TooManyRequests);

            // USER LOGIN
            app.MapPost("/api/users/login",
                async Task<IResult> (UserLoginDto dto, UserService userService) =>
                {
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
                .RequireRateLimiting("LoginPolicy")
                .Produces<UserLoginResponseDto>(StatusCodes.Status200OK)
                .Produces(StatusCodes.Status400BadRequest)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status429TooManyRequests);

            // ADMIN CREATES SSG STAFF ACCOUNT
            app.MapPost("/api/users/staff",
                async Task<IResult> (CreateStaffDto dto, UserService userService) =>
                {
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
                        var result = await userService.RegisterStaffAsync(dto);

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
                .WithName("RegisterStaff")
                .WithTags("Users")
                .RequireAuthorization(policy => policy.RequireRole("Admin"))
                .Produces<UserResponseDto>(StatusCodes.Status201Created)
                .Produces(StatusCodes.Status400BadRequest)
                .Produces(StatusCodes.Status401Unauthorized)
                .Produces(StatusCodes.Status403Forbidden)
                .Produces(StatusCodes.Status409Conflict);

            app.MapPut("/api/users/me/profile", async Task<IResult> (
                UpdateStudentProfileDto dto,
                HttpContext context,
                ApplicationDbContext db) =>
            {
                var userIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(userIdValue, out var userId))
                    return Results.Unauthorized();

                dto.FullName = dto.FullName?.Trim() ?? string.Empty;
                dto.StudentId = dto.StudentId?.Trim() ?? string.Empty;
                dto.CourseSection = dto.CourseSection?.Trim() ?? string.Empty;
                dto.Email = dto.Email?.Trim() ?? string.Empty;

                var validationResults = new List<ValidationResult>();
                var isValid = Validator.TryValidateObject(
                    dto,
                    new ValidationContext(dto),
                    validationResults,
                    validateAllProperties: true);

                if (!isValid)
                {
                    var errors = validationResults
                        .GroupBy(result => result.MemberNames.FirstOrDefault() ?? "General")
                        .ToDictionary(
                            group => group.Key,
                            group => group.Select(result => result.ErrorMessage ?? "Invalid value.").ToArray());

                    return Results.Json(new { errors }, statusCode: StatusCodes.Status400BadRequest);
                }

                var user = await db.Users.FirstOrDefaultAsync(candidate => candidate.UserId == userId);
                if (user is null || user.Role != "Student")
                    return Results.Unauthorized();

                var emailInUse = await db.Users.AnyAsync(candidate =>
                    candidate.UserId != userId && candidate.Email == dto.Email);
                if (emailInUse)
                    return Results.Conflict(new { message = "That email address is already in use." });

                var studentIdInUse = await db.Users.AnyAsync(candidate =>
                    candidate.UserId != userId && candidate.StudentId == dto.StudentId);
                if (studentIdInUse)
                    return Results.Conflict(new { message = "That Student ID is already in use." });

                user.FullName = dto.FullName;
                user.StudentId = dto.StudentId;
                user.CourseSection = dto.CourseSection;
                user.Email = dto.Email;
                user.UpdatedAt = DateTime.UtcNow;

                await db.SaveChangesAsync();

                return Results.Ok(new UserResponseDto
                {
                    UserId = user.UserId,
                    Role = user.Role,
                    StudentId = user.StudentId,
                    FullName = user.FullName,
                    CourseSection = user.CourseSection,
                    Email = user.Email,
                    AccountStatus = user.AccountStatus,
                    CreatedAt = user.CreatedAt
                });
            })
            .WithName("UpdateStudentProfile")
            .WithTags("Users")
            .RequireAuthorization(policy => policy.RequireRole("Student"))
            .Produces<UserResponseDto>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status401Unauthorized)
            .Produces(StatusCodes.Status403Forbidden)
            .Produces(StatusCodes.Status409Conflict);

            // GET CURRENT AUTHENTICATED USER
            app.MapGet("/api/users/me", async Task<IResult> (HttpContext context, ApplicationDbContext db) =>
            {
                var userIdValue = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!Guid.TryParse(userIdValue, out var userId))
                    return Results.Unauthorized();

                var user = await db.Users
                    .AsNoTracking()
                    .Where(candidate => candidate.UserId == userId)
                    .Select(candidate => new
                    {
                        userId = candidate.UserId,
                        fullName = candidate.FullName,
                        studentId = candidate.StudentId,
                        courseSection = candidate.CourseSection,
                        email = candidate.Email,
                        role = candidate.Role,
                        accountStatus = candidate.AccountStatus
                    })
                    .FirstOrDefaultAsync();

                if (user is null)
                    return Results.Unauthorized();

                return Results.Ok(user);
            })
            .WithName("GetCurrentUser")
            .WithTags("Users")
            .RequireAuthorization();

            return app;
        }
    }
}
