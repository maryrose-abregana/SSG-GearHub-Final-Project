namespace ssg_gearhub_api.DTOs.Notifications
{
    public class NotificationPreferenceResponseDto
    {
        public Guid PreferenceId { get; set; }
        public Guid UserId { get; set; }
        public bool NotifyRequests { get; set; }
        public bool NotifyReminders { get; set; }
        public bool NotifyPenalties { get; set; }
    }
}