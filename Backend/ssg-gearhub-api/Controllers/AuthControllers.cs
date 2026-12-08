using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ssg_gearhub_api.DTOs.Users;
using ssg_gearhub_api.Services.Users;
using System.Security.Claims;

namespace ssg_gearhub_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly UserService _userService;

        public AuthController(UserService userService)
        {
            _userService = userService;
        }

        /// <summary>Returns the current identity only for authenticated staff.</summary>
        [HttpGet("session")]
        [Authorize(Roles = "Staff")]
        [ProducesResponseType(typeof(UserSessionResponseDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        public ActionResult<UserSessionResponseDto> GetSession(CancellationToken cancellationToken)
        {
            return Ok(new UserSessionResponseDto(
                User.FindFirstValue(ClaimTypes.Role) ?? string.Empty,
                User.FindFirstValue(ClaimTypes.Name) ?? string.Empty,
                User.FindFirstValue(ClaimTypes.Email) ?? string.Empty));
        }

        // REGISTER   
        [HttpPost("register")]
        public async Task<IActionResult> Register(
            [FromBody] CreateUserDto dto)
        {
            try
            {
                var result = await _userService.RegisterStudentAsync(dto);

                return StatusCode(
                    StatusCodes.Status201Created,
                    result
                );
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new
                {
                    message = ex.Message
                });
            }
        }

    }
}