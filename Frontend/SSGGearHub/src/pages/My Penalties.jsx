import React from 'react';
import './My Penalties.css';

/**
 * MyPenalties Component
 * Displays the student's Outstanding Balance status, Illustrative History
 * sample penalty card, Office Contact info, and status definitions footer.
 */
export default function MyPenalties({
  pageTitle = 'My Penalties',
  outstandingBalance = {
    statusBadge: 'None assessed',
    heading: 'None assessed',
    description:
      'Juan Dela Cruz has no assessed penalties. This does not indicate a paid or resolved penalty.',
  },
  illustrativeHistory = {
    sectionTitle: 'Illustrative History',
    sectionBadge: 'Illustrative',
    items: [
      {
        id: 'sample-1',
        equipmentName: 'Projector #01',
        imageUrl:
          'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
        lines: [
          'SAMPLE ONLY - not school policy',
          'Reason: Late return',
          'Record / assessed date: Not provided',
          'Amount: ₱50.00 | Status: Unpaid',
          'Excluded from current outstanding total.',
        ],
        badges: [
          { label: 'Unpaid', variant: 'danger' },
          { label: 'Illustrative', variant: 'info' },
        ],
      },
    ],
  },
  officeContact = {
    title: 'Office Contact',
    description:
      'For an assessment or clarification, visit the SSG Office, CTU Argao Campus.',
  },
  footerNote = 'Unassessed: no amount assessed. Assessed: amount recorded by the office. Resolved: resolution recorded by the office.',
  onBack,
}) {
  const handleBack = () => {
    if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
  };

  return (
    <div className="my-penalties-container">
      {/* Mobile Status Bar Simulation */}
      <header className="status-bar">
        <span className="status-time">8:00</span>
        <div className="status-symbols">
          <span className="icon-signal">📶</span>
          <span className="icon-wifi">ᯤ</span>
          <span className="icon-battery">🪫</span>
        </div>
      </header>

      {/* Top Navigation Header */}
      <nav className="top-nav-header">
        <button
          type="button"
          aria-label="Go back"
          className="back-button"
          onClick={handleBack}
        >
          <svg
            className="arrow-back-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <h1 className="page-title">{pageTitle}</h1>
      </nav>

      {/* Main Content */}
      <main className="my-penalties-content">
        {/* Outstanding Balance Card */}
        <section className="penalties-card">
          <div className="card-header-row">
            <h2 className="card-title">Outstanding Balance</h2>
            {outstandingBalance.statusBadge && (
              <span className="badge badge-info">
                {outstandingBalance.statusBadge}
              </span>
            )}
          </div>

          <p className="balance-heading">{outstandingBalance.heading}</p>
          <p className="card-description">{outstandingBalance.description}</p>
        </section>

        {/* Illustrative History Card */}
        <section className="penalties-card">
          <div className="card-header-row">
            <h2 className="card-title">{illustrativeHistory.sectionTitle}</h2>
            {illustrativeHistory.sectionBadge && (
              <span className="badge badge-warning">
                {illustrativeHistory.sectionBadge}
              </span>
            )}
          </div>

          {illustrativeHistory.items.map((item) => (
            <div key={item.id} className="history-inner-card">
              <div className="history-thumb-wrapper">
                <img
                  src={item.imageUrl}
                  alt={item.equipmentName}
                  className="history-thumbnail"
                  loading="lazy"
                />
              </div>

              <div className="history-details">
                <h3 className="history-equipment-name">{item.equipmentName}</h3>
                <div className="history-lines">
                  {item.lines.map((line, index) => (
                    <p key={index} className="history-line">
                      {line}
                    </p>
                  ))}
                </div>

                {item.badges && item.badges.length > 0 && (
                  <div className="history-badges-row">
                    {item.badges.map((badge, index) => (
                      <span
                        key={index}
                        className={`badge badge-${badge.variant}`}
                      >
                        {badge.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Office Contact Card */}
        <section className="penalties-card">
          <h2 className="card-title">{officeContact.title}</h2>
          <p className="card-description">{officeContact.description}</p>
        </section>

        {/* Footer Note */}
        {footerNote && <p className="footer-note">{footerNote}</p>}
      </main>
    </div>
  );
}
