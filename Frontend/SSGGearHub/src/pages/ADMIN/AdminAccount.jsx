import { useState } from 'react';
import Icon from '../../components/Icon';
import { isPreviewMode } from '../../api';

const AdminAccount = ({ account, adminName, onLogout, onProfileNameChange, role }) => {
    const [displayName, setDisplayName] = useState(adminName || 'SSG Administrator');
    const [profileError, setProfileError] = useState('');
    const [profileNotice, setProfileNotice] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordNotice, setPasswordNotice] = useState('');
    const [confirmLogout, setConfirmLogout] = useState(false);

    const resetProfile = () => {
        setDisplayName(adminName || 'SSG Administrator');
        setProfileError('');
        setProfileNotice('');
    };

    const saveProfile = (event) => {
        event.preventDefault();
        setProfileError('');
        setProfileNotice('');
        if (!displayName.trim()) {
            setProfileError('Display name is required.');
            return;
        }
        if (!isPreviewMode) {
            setProfileError('Admin profile changes are not persisted yet because the backend has no profile update endpoint.');
            return;
        }
        onProfileNameChange(displayName.trim());
        setProfileNotice('Display name saved successfully for this preview session.');
    };

    const resetPassword = () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordError('');
        setPasswordNotice('');
    };

    const updatePassword = (event) => {
        event.preventDefault();
        setPasswordError('');
        setPasswordNotice('');
        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError('Enter your current password and both new password fields.');
            return;
        }
        if (newPassword.length < 8) {
            setPasswordError('Use a new password with at least 8 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError('New password and confirmation do not match.');
            return;
        }
        if (!isPreviewMode) {
            setPasswordError('Password changes are unavailable because the backend has no admin password update endpoint.');
            return;
        }
        resetPassword();
        setPasswordNotice('Password update validated in preview mode. No credential was changed.');
    };

    const requestLogout = () => {
        setConfirmLogout(true);
        setProfileError('');
        setPasswordError('');
    };

    return (
        <div className="admin-account-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Admin Account</h1>
                    <p>Manage your profile, password, and session</p>
                </div>
            </div>

            {isPreviewMode && (
                <p className="admin-data-banner" role="status">
                    Preview mode: profile updates are session-only. Password changes are validation previews and do not change credentials.
                </p>
            )}

            <div className="admin-account-columns">
                <section className="admin-panel admin-account-panel">
                    <div className="admin-account-panel-heading">
                        <div><h2>Profile Information</h2><p>Update the display name used in the admin portal.</p></div>
                    </div>
                    <form className="admin-account-form" onSubmit={saveProfile}>
                        <label>
                            <span>Display name</span>
                            <input maxLength="120" onChange={(event) => setDisplayName(event.target.value)} value={displayName} />
                            <small>This name appears in the topbar and profile surfaces.</small>
                        </label>
                        <label>
                            <span>Role</span>
                            <input readOnly value={role || 'Administrator'} />
                            <small>System access level for this account.</small>
                        </label>
                        <label>
                            <span>Account</span>
                            <input readOnly value={account || 'SSG Administrator'} />
                            <small>Minimal sample admin profile for this demo environment.</small>
                        </label>
                        <div className="admin-account-form-actions">
                            <button className="request-cancel-button" onClick={resetProfile} type="button">Cancel</button>
                            <button className="request-action-button" type="submit">Save Changes</button>
                        </div>
                    </form>
                    {(profileNotice || profileError) && (
                        <div className={`admin-account-status-card${profileError ? ' has-error' : ''}`} role={profileError ? 'alert' : 'status'}>
                            <Icon name={profileError ? 'alert' : 'check'} size={17} />
                            <div>
                                <strong>{profileError ? 'Error state' : 'Success state'}</strong>
                                <span>{profileError || profileNotice}</span>
                            </div>
                        </div>
                    )}
                </section>

                <div className="admin-account-side-column">
                    <section className="admin-panel admin-account-panel">
                        <div className="admin-account-panel-heading">
                            <div><h2>Change Password</h2><p>Update your password using the current and new credentials below.</p></div>
                        </div>
                        <form className="admin-account-form" onSubmit={updatePassword}>
                            <label>
                                <span>Current password</span>
                                <input autoComplete="current-password" onChange={(event) => setCurrentPassword(event.target.value)} type="password" value={currentPassword} />
                                <small>Enter your current password to confirm the change.</small>
                            </label>
                            <label>
                                <span>New password</span>
                                <input autoComplete="new-password" minLength="8" onChange={(event) => setNewPassword(event.target.value)} type="password" value={newPassword} />
                                <small>Use a strong password and keep it private.</small>
                            </label>
                            <label>
                                <span>Confirm new password</span>
                                <input autoComplete="new-password" onChange={(event) => setConfirmPassword(event.target.value)} type="password" value={confirmPassword} />
                                <small>Re-enter your new password to confirm.</small>
                            </label>
                            <div className="admin-account-form-actions">
                                <button className="request-cancel-button" onClick={resetPassword} type="button">Cancel</button>
                                <button className="request-action-button" type="submit">Update Password</button>
                            </div>
                        </form>
                        {(passwordNotice || passwordError) && (
                            <div className={`admin-account-status-card${passwordError ? ' has-error' : ''}`} role={passwordError ? 'alert' : 'status'}>
                                <Icon name={passwordError ? 'alert' : 'check'} size={17} />
                                <div><strong>{passwordError ? 'Error state' : 'Success state'}</strong><span>{passwordError || passwordNotice}</span></div>
                            </div>
                        )}
                        <div className="admin-account-logout-card">
                            <div><strong>Logout</strong><span>End your current session and return to the login screen.</span></div>
                            <div className="admin-account-form-actions">
                                <button className="request-cancel-button" onClick={() => setConfirmLogout(false)} type="button">Cancel</button>
                                <button className="admin-account-logout-button" onClick={requestLogout} type="button">Log out</button>
                            </div>
                            <small>Destructive action — this will discard any unsaved changes.</small>
                        </div>
                    </section>
                </div>
            </div>

            {confirmLogout && (
                <>
                    <button className="admin-account-logout-scrim" aria-label="Cancel logout" onClick={() => setConfirmLogout(false)} type="button" />
                    <section className="admin-panel admin-account-logout-confirm" role="alertdialog" aria-modal="true" aria-labelledby="admin-logout-title">
                        <div>
                            <h2 id="admin-logout-title">Log out of SSG GearHub?</h2>
                            <p>You will be signed out immediately and any unsaved changes will be discarded.</p>
                        </div>
                        <div>
                            <button className="request-cancel-button" onClick={() => setConfirmLogout(false)} type="button">Cancel</button>
                            <button className="admin-account-logout-button" onClick={onLogout} type="button">Log out</button>
                        </div>
                    </section>
                </>
            )}

            <section className="admin-panel admin-account-logout-footer">
                <div><strong>Log out of SSG GearHub?</strong><span>You will be signed out immediately and any unsaved changes will be discarded.</span></div>
                <div>
                    <button className="request-cancel-button" onClick={() => setConfirmLogout(false)} type="button">Cancel</button>
                    <button className="admin-account-logout-button" onClick={requestLogout} type="button">Log out</button>
                </div>
            </section>
        </div>
    );
};

export default AdminAccount;
