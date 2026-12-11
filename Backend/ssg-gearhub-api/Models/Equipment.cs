using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.Models
{
    public class Equipment
    {
        [Key]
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

        [Required]
        [Range(0, int.MaxValue)]
        public int AvailableStock { get; set; }

        public string? Description { get; set; }

        public string? ImageUrl { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }

        public bool IsDeleted { get; set; } = false;

        [Timestamp]
        public byte[] RowVersion { get; set; } = Array.Empty<byte>();
    }
}
