namespace ssg_gearhub_api.DTOs.BorrowingRequests
{
    public class IssueHandoverQrResponseDto
    {
        public string QrToken { get; set; } = string.Empty;

        public DateTime ExpiresAtUtc { get; set; }
    }
}
