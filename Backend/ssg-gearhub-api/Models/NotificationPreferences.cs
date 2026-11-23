using System.ComponentModel.DataAnnotations;

namespace ssg_gearhub_api.Models
{
    public class NotificationPreference
    {
        [Key]
        public Guid PreferenceId { get; set; }

        [Required]
        public Guid UserId { get; set; }

        public bool NotifyRequests { get; set; } = true;

        public bool NotifyReminders { get; set; } = true;

        public bool NotifyPenalties { get; set; } = true;
    }
}
