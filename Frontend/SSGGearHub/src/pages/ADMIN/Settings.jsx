import { useState } from 'react';
import Icon from '../../components/Icon';
import { isPreviewMode } from '../../api';

const defaultNotifications = {
    requestUpdates: true,
    releaseInstructions: true,
    returnConfirmation: true,
    assessedPenalties: true,
};

const notificationItems = [
    { key: 'requestUpdates', title: 'Request approval / rejection', detail: 'Notify the student after approval or rejection; rejection includes the recorded reason.', icon: 'requests', color: 'red' },
    { key: 'releaseInstructions', title: 'Release instructions', detail: 'Notify the student when an approved request is ready for office pickup.', icon: 'clock', color: 'gold' },
    { key: 'returnConfirmation', title: 'Return confirmation', detail: 'Notify the student only after physical receipt and inspection are confirmed.', icon: 'records', color: 'blue' },
    { key: 'assessedPenalties', title: 'Assessed penalties', detail: 'Notify the student of the approved assessment reason, amount, and calculation.', icon: 'penalty', color: 'red' },
];

const Settings = ({ adminName, notificationPreferences, onNotificationPreferencesChange, onOpenPenaltyRules, onProfileNameChange }) => {
    const [displayName, setDisplayName] = useState(adminName || 'SSG Administrator');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [notifications, setNotifications] = useState(notificationPreferences || defaultNotifications);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const resetForm = () => {
        setDisplayName(adminName || 'SSG Administrator');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setNotifications(notificationPreferences || defaultNotifications);
        setSuccess('');
        setError('');
    };

    const handleSave = (event) => {
        event.preventDefault();
        setSuccess('');
        setError('');

        if (!displayName.trim()) {
            setError('Display name is required.');
            return;
        }
        if (newPassword || confirmPassword) {
            if (!currentPassword) {
                setError('Enter your current password before changing it.');
                return;
            }
            if (newPassword.length < 8) {
                setError('New password must contain at least 8 characters.');
                return;
            }
            if (newPassword !== confirmPassword) {
                setError('New password and confirmation do not match.');
                return;
            }
        }
        if (currentPassword && !newPassword && !confirmPassword) {
            setError('Enter and confirm a new password, or clear the current password field.');
            return;
        }

        if (!isPreviewMode) {
            setError('Admin settings are not persisted yet. The backend does not provide admin profile, password, or notification settings endpoints.');
            return;
        }

        onProfileNameChange(displayName.trim());
        onNotificationPreferencesChange(notifications);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setSuccess('Settings saved in preview mode. Changes are not stored on the server.');
    };

    return (
        <div className="settings-page">
            <div className="admin-page-heading">
                <div>
                    <h1>System Settings</h1>
                    <p>{isPreviewMode ? 'Sample environment' : 'Admin preferences'} · Snapshot as of {new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date())}</p>
                </div>
            </div>

            {isPreviewMode && (
                <p className="admin-data-banner" role="status">
                    Preview mode: settings are saved for this session only and are not sent to the server.
                </p>
            )}

            <form onSubmit={handleSave}>
                <section className="admin-panel settings-panel">
                    <div className="settings-panel-heading">
                        <div>
                            <h2>Account &amp; Security</h2>
                            <p>Admin profile and password management</p>
                        </div>
                        <span>Sample profile</span>
                    </div>
                    <div className="settings-fields-grid">
                        <label className="settings-field">
                            <span>Display name</span>
                            <input
                                autoComplete="name"
                                maxLength="120"
                                onChange={(event) => setDisplayName(event.target.value)}
                                value={displayName}
                            />
                        </label>
                        <label className="settings-field">
                            <span>Current password</span>
                            <input
                                autoComplete="current-password"
                                onChange={(event) => setCurrentPassword(event.target.value)}
                                placeholder="Required for password changes"
                                type="password"
                                value={currentPassword}
                            />
                            <small>Required for password changes</small>
                        </label>
                        <label className="settings-field">
                            <span>New password</span>
                            <input
                                autoComplete="new-password"
                                minLength="8"
                                onChange={(event) => setNewPassword(event.target.value)}
                                placeholder="Enter new password"
                                type="password"
                                value={newPassword}
                            />
                            <small>Required for password changes</small>
                        </label>
                        <label className="settings-field">
                            <span>Confirm new password</span>
                            <input
                                autoComplete="new-password"
                                onChange={(event) => setConfirmPassword(event.target.value)}
                                placeholder="Re-enter new password"
                                type="password"
                                value={confirmPassword}
                            />
                            <small>Required for password changes</small>
                        </label>
                    </div>
                </section>

                <section className="admin-panel settings-panel">
                    <div className="settings-panel-heading">
                        <div>
                            <h2>Notification Preferences</h2>
                            <p>System alerts for approvals, releases, returns, and penalties</p>
                        </div>
                        <span>Student notifications</span>
                    </div>
                    <div className="settings-notification-list">
                        {notificationItems.map((item) => (
                            <div className="settings-notification-row" key={item.key}>
                                <span className={`settings-notification-icon ${item.color}`}><Icon name={item.icon} size={16} /></span>
                                <div>
                                    <strong>{item.title}</strong>
                                    <p>{item.detail}</p>
                                </div>
                                <button
                                    aria-checked={notifications[item.key]}
                                    aria-label={`${item.title}: ${notifications[item.key] ? 'enabled' : 'disabled'}`}
                                    className={`settings-notification-state${notifications[item.key] ? ' is-enabled' : ''}`}
                                    onClick={() => {
                                        setNotifications((current) => ({ ...current, [item.key]: !current[item.key] }));
                                        setSuccess('');
                                    }}
                                    role="switch"
                                    type="button"
                                >
                                    {notifications[item.key] ? 'Enabled' : 'Disabled'}
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="admin-panel settings-panel settings-duration-panel">
                    <div className="settings-panel-heading">
                        <div>
                            <h2>Borrowing Duration</h2>
                            <p>Default borrowing window pending approved school policy</p>
                        </div>
                        <span>Not configured</span>
                    </div>
                    <label className="settings-field">
                        <span>Default borrowing days</span>
                        <input disabled min="1" placeholder="Not configured pending approved school policy" type="number" />
                        <small>This field is intentionally left blank until an approved policy is available for implementation.</small>
                    </label>
                </section>

                <section className="admin-panel settings-panel">
                    <div className="settings-panel-heading">
                        <div>
                            <h2>Penalty Policies</h2>
                            <p>Penalty rules are managed in a separate related settings screen</p>
                        </div>
                        <span>Related settings</span>
                    </div>
                    <div className="settings-field">
                        <span>Penalty rules reference</span>
                        <button className="settings-policy-link" onClick={onOpenPenaltyRules} type="button">
                            Manage Penalty Rules <Icon name="release" size={14} />
                        </button>
                        <small>Rates, conditions, and resolution logic are managed separately and are not duplicated here.</small>
                    </div>
                </section>

                <section className="admin-panel settings-panel settings-policy-readonly">
                    <div className="settings-panel-heading">
                        <div>
                            <h2>Approved Borrowing / Return Policy</h2>
                            <p>Read-only workflow safeguards and policy reference</p>
                        </div>
                        <span>Read-only</span>
                    </div>
                    <ol>
                        <li><span>1</span><div><strong>Approval reserves equipment</strong><small>Approval only reserves the item and does not release it automatically.</small></div></li>
                        <li><span>2</span><div><strong>Completion requires physical receipt + condition inspection</strong><small>Return completion is not finalized until the item is physically received and inspected.</small></div></li>
                        <li><span>3</span><div><strong>Resolution is separate from return confirmation</strong><small>Penalty resolution, condition notes, and follow-up actions remain separate workflow steps.</small></div></li>
                    </ol>
                </section>

                <div className="settings-actions">
                    <div className="settings-feedback" aria-live="polite">
                        {success && <span className="settings-success"><Icon name="check" size={16} /><span><strong>Success state</strong><small>{success}</small></span></span>}
                        {error && <span className="settings-error"><Icon name="alert" size={16} /><span><strong>Error state</strong><small>{error}</small></span></span>}
                    </div>
                    <div className="settings-action-buttons">
                        <button className="request-cancel-button" onClick={resetForm} type="button">Cancel</button>
                        <button className="request-action-button" type="submit">Save Changes</button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Settings;
