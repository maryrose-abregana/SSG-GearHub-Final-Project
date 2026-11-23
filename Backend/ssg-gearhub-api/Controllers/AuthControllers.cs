using Microsoft.AspNetCore.Mvc;
using ssg_gearhub_api.DTOs.Users;
using ssg_gearhub_api.Services.Users;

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

        // LOGIN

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