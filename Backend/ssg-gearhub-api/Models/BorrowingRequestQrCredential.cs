using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.Models
{
    public class BorrowingRequestQrCredential
    {
        [Key]
        [Required]
        public Guid CredentialId { get; set; }

        [Required]
        [StringLength(50)]
        public string RequestId { get; set; } = string.Empty;

        [Required]
        [StringLength(64, MinimumLength = 64)]
        public string TokenHash { get; set; } = string.Empty;

        [Required]
        public DateTime GeneratedAtUtc { get; set; }

        [Required]
        public DateTime ExpiresAtUtc { get; set; }

        public DateTime? ConsumedAtUtc { get; set; }

        public DateTime? InvalidatedAtUtc { get; set; }

        [Timestamp]
        public byte[] RowVersion { get; set; } = Array.Empty<byte>();
    }
}
