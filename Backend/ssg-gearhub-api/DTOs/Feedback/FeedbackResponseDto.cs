namespace ssg_gearhub_api.DTOs.Feedback
{
    public class FeedbackResponseDto
    {
        public Guid FeedbackId { get; set; }

        public string RequestId { get; set; } = string.Empty;

        public Guid UserId { get; set; }

        public int BorrowingExperienceRating { get; set; }

        public int EquipmentRating { get; set; }

        public string? Comments { get; set; }

        public string Status { get; set; } = string.Empty;

        public Guid? ReviewedByAdminId { get; set; }

        public DateTime? ReviewedAt { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}