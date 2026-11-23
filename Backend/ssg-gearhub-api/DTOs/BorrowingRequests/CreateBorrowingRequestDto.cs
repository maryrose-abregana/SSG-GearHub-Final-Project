using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.DTOs.BorrowingRequests
{
    public class CreateBorrowingRequestDto
    {
        [Required]
        [StringLength(50)]
        public string EquipmentId { get; set; } = string.Empty;

        [Required]
        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        [Required]
        public DateOnly IntendedBorrowingDate { get; set; }

        [Required]
        public DateOnly ExpectedReturnDate { get; set; }

        [Required]
        public string Purpose { get; set; } = string.Empty;

        [Required]
        public bool AgreementAccepted { get; set; }
    }
}
