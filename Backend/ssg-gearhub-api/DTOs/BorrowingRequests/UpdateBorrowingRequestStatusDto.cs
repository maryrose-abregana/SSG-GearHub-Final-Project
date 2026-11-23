using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.DTOs.BorrowingRequests
{
    public class UpdateBorrowingRequestStatusDto
    {
        [Required]
        [StringLength(30)]
        public string Status { get; set; } = string.Empty;

        public string? RejectionReason { get; set; }
    }
}
