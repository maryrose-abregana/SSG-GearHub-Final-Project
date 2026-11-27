using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.DTOs.BorrowingRequests
{
    public class ConfirmReturnDto
    {
        [Required]
        [StringLength(50)]
        public string ReturnCondition { get; set; } = string.Empty;

        [StringLength(500)]
        public string? InspectionNotes { get; set; }
    }
}
