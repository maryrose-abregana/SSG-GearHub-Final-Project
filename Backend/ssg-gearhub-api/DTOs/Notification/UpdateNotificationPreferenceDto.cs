namespace ssg_gearhub_api.DTOs.Notifications
{
    public class UpdateNotificationPreferenceDto
    {
        public bool NotifyRequests { get; set; }
        public bool NotifyReminders { get; set; }
        public bool NotifyPenalties { get; set; }
    }
}