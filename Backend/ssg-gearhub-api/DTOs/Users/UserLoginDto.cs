using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.DTOs.Users
{
    public class UserLoginDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;
    }
}
