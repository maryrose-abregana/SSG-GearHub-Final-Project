using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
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

            // GET CURRENT AUTHENTICATED USER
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

            return app;
        }
    }
}
