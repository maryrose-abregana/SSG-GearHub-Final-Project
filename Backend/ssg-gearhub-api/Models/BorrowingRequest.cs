using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ssg_gearhub_api.Models
{
    public class BorrowingRequest
    {
        [Key]
        [Required]
        [StringLength(50)]
        public string RequestId { get; set; } = string.Empty;

        [Required]
        public Guid UserId { get; set; }

        [Required]
        [StringLength(50)]
        public string EquipmentId { get; set; } = string.Empty;

        [Required]
        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        [Required]
        [Column(TypeName = "date")]
        public DateOnly IntendedBorrowingDate { get; set; }

        [Required]
        [Column(TypeName = "date")]
        public DateOnly ExpectedReturnDate { get; set; }

        [Column(TypeName = "date")]
        public DateOnly? ActualReturnDate { get; set; }

        [Required]
        public string Purpose { get; set; } = string.Empty;

        [Required]
        [StringLength(30)]
        public string Status { get; set; } = string.Empty;

        public string? RejectionReason { get; set; }

        public bool AgreementAccepted { get; set; } = false;

        public DateTime? AgreementAcceptedAt { get; set; }

        public bool PhysicalHandoverRecorded { get; set; } = false;

        public Guid? ReleasedByAdminId { get; set; }

        public DateTime? ReleasedAt { get; set; }

        public string? ReleaseMethod { get; set; }

        public Guid? ReviewedByAdminId { get; set; }

        public DateTime? ReviewedAt { get; set; }

        public bool AdminReturnConfirmed { get; set; } = false;

        public DateTime? ReturnRequestedAt { get; set; }

        [StringLength(50)]
        public string? ReturnCondition { get; set; }

        public string? InspectionNotes { get; set; }

        public Guid? ReceivedByAdminId { get; set; }

        public DateTime? ReturnedAt { get; set; }

        [Required]
        public DateTime SubmittedAt { get; set; }

        [Required]
        public DateTime UpdatedAt { get; set; }

        [Timestamp]
        public byte[] RowVersion { get; set; } = Array.Empty<byte>();
    }
}
