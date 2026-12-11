namespace ssg_gearhub_api.DTOs.BorrowingRequests
{
    public class StaffBorrowingRequestResponseDto
    {
        public string RequestId { get; set; } = string.Empty;
        public Guid UserId { get; set; }
        public string EquipmentId { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public DateOnly IntendedBorrowingDate { get; set; }
        public DateOnly ExpectedReturnDate { get; set; }
        public DateOnly? ActualReturnDate { get; set; }
        public string Purpose { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string? RejectionReason { get; set; }
        public bool AgreementAccepted { get; set; }
        public DateTime? AgreementAcceptedAt { get; set; }
        public bool PhysicalHandoverRecorded { get; set; }
        public Guid? ReleasedByAdminId { get; set; }
        public DateTime? ReleasedAt { get; set; }
        public string? ReleaseMethod { get; set; }
        public Guid? ReviewedByAdminId { get; set; }
        public DateTime? ReviewedAt { get; set; }
        public bool AdminReturnConfirmed { get; set; }
        public DateTime? ReturnRequestedAt { get; set; }
        public string? ReturnCondition { get; set; }
        public string? InspectionNotes { get; set; }
        public Guid? ReceivedByAdminId { get; set; }
        public DateTime? ReturnedAt { get; set; }
        public DateTime SubmittedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public byte[] RowVersion { get; set; } = Array.Empty<byte>();
        public string StudentName { get; set; } = string.Empty;
        public string? StudentId { get; set; }
    }
}
