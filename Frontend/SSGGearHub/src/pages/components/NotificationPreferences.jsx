export default function NotificationPreferences({
  BackIcon,
  onBack,
  hasUnsavedChanges,
  saveMessage,
  onSave,
  preferences,
  onToggle,
  onCancel
}) {
  const notificationPreferences = preferences;
  const handleNotificationToggle = onToggle;
  const handleNotificationSave = onSave;
  const handleNotificationCancel = onCancel;
  const notificationSaveMessage = saveMessage;
  const hasUnsavedNotificationChanges = hasUnsavedChanges;
  return <div className="notification-prefs-container">
    <header className="notification-prefs-header">
      <button type="button" className="notification-prefs-back-button" aria-label="Return to profile menu" onClick={onBack}>
        <BackIcon />
      </button>
      <h1 className="notification-prefs-title">
        Notification Preferences
      </h1>
    </header>

    {/* =========================================================
    NOTIFICATION PREFERENCES SECTION
========================================================= */}
    <section className="notification-prefs-content">
      <p className="notification-prefs-subtitle">
        Choose which notification categories you receive.
      </p>

      <section className={`notification-prefs-unsaved-banner ${hasUnsavedNotificationChanges ? 'is-dirty' : ''}`} role="status">
        <h2>Changes are not saved yet</h2>
        <p>
          Select Save to apply these preferences. Cancel leaves your saved
          preferences unchanged.
        </p>
      </section>

      <form className="notification-prefs-form" onSubmit={handleNotificationSave}>
        <section className="notification-prefs-card">
          {[{
            key: 'requests',
            title: 'Requests',
            description: 'Request submissions and status updates.'
          }, {
            key: 'reminders',
            title: 'Reminders',
            description: 'Borrowing and return reminders.'
          }, {
            key: 'penalties',
            title: 'Penalties',
            description: 'Updates about penalties recorded by the office.'
          }].map((category, index, categories) => {
            const isOn = Boolean(notificationPreferences[category.key]);
            return <div key={category.key}>
                <div className="notification-pref-row">
                  <div className="notification-pref-info">
                    <span className="notification-pref-title">
                      {category.title}
                    </span>
                    <span className="notification-pref-description">
                      {category.description}
                    </span>
                  </div>
                  <div className="notification-pref-toggle-group">
                    <button type="button" role="switch" aria-checked={isOn} aria-label={`${category.title} notifications`} className={`notification-toggle-switch ${isOn ? 'on' : 'off'}`} onClick={() => handleNotificationToggle(category.key)}>
                      <span className="notification-toggle-thumb" />
                    </button>
                    <span className="notification-toggle-state">
                      {isOn ? 'On' : 'Off'}
                    </span>
                  </div>
                </div>
                {index < categories.length - 1 && <div className="notification-pref-divider" />}
              </div>;
          })}
        </section>

        {notificationSaveMessage && <p className="notification-prefs-save-message" role="status">
            {notificationSaveMessage}
          </p>}

        <p className="notification-prefs-helper-note">
          These categories match Notifications: Requests, Reminders and Penalties.
        </p>

        <div className="notification-prefs-actions-stack">
          <button type="submit" className="notification-prefs-save-button">
            Save
          </button>
          <button type="button" className="notification-prefs-cancel-button" onClick={handleNotificationCancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  </div>;
}
