namespace ssg_gearhub_api.DTOs.Equipment
{
    public class EquipmentResponseDto
    {
        public string EquipmentId { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public string Category { get; set; } = string.Empty;

        public string? Owner { get; set; }

        public int TotalStock { get; set; }

        public int AvailableStock { get; set; }

        public string? Description { get; set; }

        public string? ImageUrl { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
