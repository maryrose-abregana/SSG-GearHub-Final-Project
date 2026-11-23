namespace ssg_gearhub_api.DTOs.Users
{
    public class UserLoginResponseDto
    {
        public string Token { get; set; } = string.Empty;

        public string TokenType { get; set; } = "Bearer";

        public DateTime ExpiresAt { get; set; }

        public UserResponseDto User { get; set; } = new();
    }
}