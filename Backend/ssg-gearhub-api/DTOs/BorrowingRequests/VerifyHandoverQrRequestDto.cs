using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.DTOs.BorrowingRequests
{
    public class VerifyHandoverQrRequestDto
    {
        [Required]
        [StringLength(43, MinimumLength = 43)]
        public string QrToken { get; set; } = string.Empty;
    }
}
