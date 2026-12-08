namespace ssg_gearhub_api.DTOs.Users
{
    /// <summary>Authenticated identity details used to validate an active session.</summary>
    public sealed record UserSessionResponseDto(
        string Role,
        string Name,
        string Email);
}
