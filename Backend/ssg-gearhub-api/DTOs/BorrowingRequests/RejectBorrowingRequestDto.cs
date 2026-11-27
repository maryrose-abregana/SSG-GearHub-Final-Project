using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.DTOs.BorrowingRequests
{
    public class RejectBorrowingRequestDto
    {
        [Required]
        [StringLength(500, MinimumLength = 3)]
        public string RejectionReason { get; set; } = string.Empty;
    }
}