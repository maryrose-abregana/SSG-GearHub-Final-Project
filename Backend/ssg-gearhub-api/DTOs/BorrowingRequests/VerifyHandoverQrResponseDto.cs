namespace ssg_gearhub_api.DTOs.BorrowingRequests
{
    public class VerifyHandoverQrResponseDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string StudentName { get; set; } = string.Empty;

        public string? StudentId { get; set; }

        public string EquipmentId { get; set; } = string.Empty;

        public string EquipmentName { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public string Status { get; set; } = string.Empty;
    }
}
