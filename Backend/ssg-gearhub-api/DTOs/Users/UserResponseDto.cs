namespace ssg_gearhub_api.DTOs.Users
{
    public class UserResponseDto
    {
        public Guid UserId { get; set; }

        public string Role { get; set; } = string.Empty;

        public string? StudentId { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string? CourseSection { get; set; }

        public string Email { get; set; } = string.Empty;

        public string AccountStatus { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
    }
}
