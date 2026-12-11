export default function HelpSupport({ BackIcon, onBack }) {
  return (
    <div className="help-support-container">
      <header className="help-support-header">
        <button type="button" className="help-support-back-button" aria-label="Return to profile menu" onClick={onBack}>
          <BackIcon />
        </button>
        <h1 className="help-support-title">Help &amp; Support</h1>
      </header>

      <section className="help-support-content">
        <p className="help-support-portal-subtitle">SSG GearHub · Student Portal</p>

        <section className="help-support-card help-support-office-card">
          <div className="help-support-office-header">
            <span className="help-support-pin-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z" />
              </svg>
            </span>
            <div className="help-support-office-title-group">
              <h2>Campus support</h2>
              <p>CTU Argao Campus</p>
            </div>
          </div>
          <p className="help-support-card-description">
            For assistance, use the official campus channels or visit the appropriate campus office.
          </p>
        </section>

        <section className="help-support-faq-section">
          <h2>Common questions</h2>
          <div className="help-support-faq-list">
            <article className="help-support-card help-support-faq-card">
              <h3>How do I request equipment?</h3>
              <p>Choose equipment in Browse, complete the required fields, then review and submit your request. The request status is updated through the GearHub borrowing workflow.</p>
            </article>

            <article className="help-support-card help-support-faq-card">
              <h3>Where can I check my request?</h3>
              <p>Open My Requests to check your request status and borrowing history. Notifications may also contain updates about your requests.</p>
            </article>

            <article className="help-support-card help-support-faq-card">
              <h3>When is my return completed?</h3>
              <p>Submit a return request and bring the equipment to the appropriate office. Return completion depends on the required return process and confirmation in GearHub.</p>
            </article>

            <article className="help-support-card help-support-faq-card">
              <h3>Who can help with my account or penalties?</h3>
              <p>For account, request, or penalty assistance, use official CTU Argao Campus channels.</p>
            </article>
          </div>
        </section>

        <section className="help-support-actions-section">
          <button type="button" className="help-support-back-profile-button" onClick={onBack}>Back to Profile</button>
        </section>
      </section>
    </div>
  );
}
