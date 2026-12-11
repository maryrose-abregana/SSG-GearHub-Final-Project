using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ssg_gearhub_api.Models
{
    public class Feedback
    {
        [Key]
        public Guid FeedbackId { get; set; }

        [Required]
        [StringLength(50)]
        public string RequestId { get; set; } = string.Empty;

        [Required]
        public Guid UserId { get; set; }

        [Required]
        [Range(1, 5)]
        public int BorrowingExperienceRating { get; set; }

        [Required]
        [Range(1, 5)]
        public int EquipmentRating { get; set; }

        [Column(TypeName = "nvarchar(max)")]
        public string? Comments { get; set; }

        [Required]
        [StringLength(20)]
        public string Status { get; set; } = string.Empty;

        public Guid? ReviewedByAdminId { get; set; }

        public DateTime? ReviewedAt { get; set; }

        [Required]
        public DateTime CreatedAt { get; set; }
    }
}
