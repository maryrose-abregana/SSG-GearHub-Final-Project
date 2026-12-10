using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.DTOs.Users
{
    public class CreateStaffDto
    {
        [Required]
        [StringLength(255)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [StringLength(255)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(8)]
        [StringLength(100)]
        public string Password { get; set; } = string.Empty;
    }
}