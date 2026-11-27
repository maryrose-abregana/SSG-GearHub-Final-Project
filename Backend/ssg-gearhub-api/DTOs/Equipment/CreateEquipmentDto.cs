using System.ComponentModel.DataAnnotations;
using ssg_gearhub_api.DTOs.Equipment;

namespace ssg_gearhub_api.DTOs.Equipment
{
    public class CreateEquipmentDto
    {
        [Required]
        [StringLength(50)]
        public string EquipmentId { get; set; } = string.Empty;

        [Required]
        [StringLength(250)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string Category { get; set; } = string.Empty;

        [StringLength(255)]
        public string? Owner { get; set; }

        [Required]
        [Range(0, int.MaxValue)]
        public int TotalStock { get; set; }

        public string? Description { get; set; }

        public string? ImageUrl { get; set; }
    }
}
