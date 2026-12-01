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

    }
}