namespace ssg_gearhub_api.DTOs.BorrowingRequests
{
    public class BorrowingRequestResponseDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string EquipmentId { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public DateOnly IntendedBorrowingDate { get; set; }

        public DateOnly ExpectedReturnDate { get; set; }

        public DateOnly? ActualReturnDate { get; set; }

        public string Purpose { get; set; } = string.Empty;

        public string Status { get; set; } = string.Empty;

        public string? RejectionReason { get; set; }

        public DateTime SubmittedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
