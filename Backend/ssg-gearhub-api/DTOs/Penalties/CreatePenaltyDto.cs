using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.DTOs.Penalties
{
    public class CreatePenaltyDto
    {
        [Required]
        [StringLength(50)]
        public string RequestId { get; set; } = string.Empty;

        [Required]
        [StringLength(500)]
        public string Reason { get; set; } = string.Empty;

        [Required]
        [Range(typeof(decimal), "0.01", "99999999.99")]
        public decimal Amount { get; set; }
    }
}
