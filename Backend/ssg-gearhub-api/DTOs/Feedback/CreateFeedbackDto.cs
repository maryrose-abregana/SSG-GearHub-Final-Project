using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.DTOs.Feedback
{
    public class CreateFeedbackDto
    {
        [Required]
        [StringLength(50)]
        public string RequestId { get; set; } = string.Empty;

        [Required]
        [Range(1, 5)]
        public int BorrowingExperienceRating { get; set; }

        [Required]
        [Range(1, 5)]
        public int EquipmentRating { get; set; }

        public string? Comments { get; set; }
    }
}
