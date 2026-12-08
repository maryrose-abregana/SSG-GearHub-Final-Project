export default function ChangePassword({
  BackIcon,
  onBack,
  formData,
  error,
  onChange,
  onSubmit
}) {
  return <div className="change-password-container">
    <header className="change-password-header">
      <button type="button" className="change-password-back-button" aria-label="Return to profile menu" onClick={onBack}>
        <BackIcon />
      </button>
      <h1 className="change-password-title">Change Password</h1>
    </header>

    {/* =========================================================
    CHANGE PASSWORD SECTION
========================================================= */}
    <section className="change-password-content">
      <form className="change-password-form" onSubmit={onSubmit}>
        <div className="change-password-form-card">
          <div className="change-password-form-group">
            <label htmlFor="change-current-password">
              Current Password<span className="change-password-required">*</span>
            </label>
            <input id="change-current-password" type="password" placeholder="Enter current password" value={formData.currentPassword} onChange={onChange('currentPassword')} autoComplete="current-password" required />
          </div>

          <div className="change-password-form-group">
            <label htmlFor="change-new-password">
              New Password<span className="change-password-required">*</span>
            </label>
            <input id="change-new-password" type="password" placeholder="Enter new password" value={formData.newPassword} onChange={onChange('newPassword')} autoComplete="new-password" required />
          </div>

          <div className="change-password-form-group">
            <label htmlFor="change-confirm-password">
              Confirm Password<span className="change-password-required">*</span>
            </label>
            <input id="change-confirm-password" type="password" placeholder="Re-enter new password" value={formData.confirmPassword} onChange={onChange('confirmPassword')} autoComplete="new-password" required />
          </div>
        </div>

        {error && <p className="change-password-error" role="alert">
            {error}
          </p>}

        <div className="change-password-actions-stack">
          <button type="submit" className="change-password-save-button">
            Save Changes
          </button>
          <button type="button" className="change-password-cancel-button" onClick={onBack}>
            Cancel
          </button>
        </div>
      </form>

      <p className="change-password-helper-note">
        * Required. Password requirements are defined by the school. Confirm Password must match New Password.
      </p>
    </section>
  </div>;
}
