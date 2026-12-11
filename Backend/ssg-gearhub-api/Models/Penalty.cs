using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ssg_gearhub_api.Models
{
    public class Penalty
    {
        [Key]
        public Guid PenaltyId { get; set; }

        [Required]
        public Guid UserId { get; set; }

        [Required]
        [StringLength(50)]
        public string RequestId { get; set; } = string.Empty;

        [Required]
        [Column(TypeName = "nvarchar(max)")]
        public string Reason { get; set; } = string.Empty;

        [Required]
        [Column(TypeName = "decimal(10,2)")]
        [Range(typeof(decimal), "0", "99999999.99")]
        public decimal Amount { get; set; }

        [Required]
        [StringLength(30)]
        public string Status { get; set; } = string.Empty;

        [Required]
        [Column(TypeName = "date")]
        public DateOnly AssessedDate { get; set; }

        public Guid? AssessedByAdminId { get; set; }

        [Column(TypeName = "date")]
        public DateOnly? ResolvedDate { get; set; }

        public Guid? ResolvedByAdminId { get; set; }
    }
}
