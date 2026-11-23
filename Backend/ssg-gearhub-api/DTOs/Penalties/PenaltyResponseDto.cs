namespace ssg_gearhub_api.DTOs.Penalties
{
    public class PenaltyResponseDto
    {
        public Guid PenaltyId { get; set; }

        public Guid UserId { get; set; }

        public string RequestId { get; set; } = string.Empty;

        public string Reason { get; set; } = string.Empty;

        public decimal Amount { get; set; }

        public string Status { get; set; } = string.Empty;

        public DateOnly AssessedDate { get; set; }

        public Guid? AssessedByAdminId { get; set; }

        public DateOnly? ResolvedDate { get; set; }

        public Guid? ResolvedByAdminId { get; set; }
    }
}
