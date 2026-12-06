import React from 'react';
import './Request Submitted.css';

/**
 * RequestSubmitted Component
 * Confirmation screen displayed after a user submits an equipment return request.
 */
export default function RequestSubmitted({
  pageTitle = 'Return Request',
  heading = 'Return request submitted',
  equipment = {
    name: 'Projector #01',
    quantity: 1,
    requestId: 'REQ-2026-010',
    intendedDates: '16–18 Sep 2026',
    purpose: 'Class Presentation',
    imageUrl:
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
  },
  statusBox = {
    title: 'Return Pending',
    subtitle: 'Awaiting physical return',
  },
  footerLines = [
    'Simulated future stage, not a live return record.',
    'Admin snapshot, 15 Sep 2026: Pending review.',
    'Actual return and inspection: Not yet recorded.',
  ],
  onBack,
  onViewMyRequest,
}) {
  const handleBack = () => {
    if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
  };

  const handleViewRequest = () => {
    if (onViewMyRequest) onViewMyRequest(equipment.requestId);
    else console.log('View My Request clicked for:', equipment.requestId);
  };

  return (
    <div className="request-submitted-container">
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
      <main className="request-submitted-content">
        {/* Success Hero */}
        <section className="success-hero">
          <div className="success-icon-circle" aria-hidden="true">
            <svg
              className="success-check-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>

          <h2 className="success-heading">{heading}</h2>
        </section>

        {/* Equipment Summary Card */}
        <section className="equipment-card">
          <div className="equipment-thumb-wrapper">
            <img
              src={equipment.imageUrl}
              alt={equipment.name}
              className="equipment-thumbnail"
              loading="lazy"
            />
          </div>

          <div className="equipment-info">
            <h3 className="equipment-name">
              {equipment.name} · Qty {equipment.quantity}
            </h3>
            <p className="equipment-meta">{equipment.requestId}</p>
            <p className="equipment-meta">
              Intended: {equipment.intendedDates}
            </p>
            <p className="equipment-meta">{equipment.purpose}</p>
          </div>
        </section>

        {/* Return Pending Status Box */}
        {statusBox && (
          <section className="status-box" role="status">
            <h3 className="status-box-title">{statusBox.title}</h3>
            <div className="status-box-row">
              <span className="status-dot" aria-hidden="true" />
              <p className="status-box-subtitle">{statusBox.subtitle}</p>
            </div>
          </section>
        )}

        {/* Primary Action Button */}
        <section className="actions-section">
          <button
            type="button"
            className="btn-primary"
            onClick={handleViewRequest}
          >
            View My Request
          </button>
        </section>

        {/* Footer Note */}
        {footerLines && footerLines.length > 0 && (
          <footer className="footer-note">
            {footerLines.map((line, index) => (
              <p key={index} className="footer-note-line">
                {line}
              </p>
            ))}
          </footer>
        )}
      </main>
    </div>
  );
}
