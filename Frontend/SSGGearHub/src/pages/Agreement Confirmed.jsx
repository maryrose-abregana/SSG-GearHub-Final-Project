import React from 'react';
import './Agreement Confirmed.css';

// SVG Icons
const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"></line>
    <polyline points="12 19 5 12 12 5"></polyline>
  </svg>
);

const LightbulbIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#facc15" stroke="#ca8a04" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18h6"></path>
    <path d="M10 22h4"></path>
    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
  </svg>
);

const QrCodeGraphic = () => (
  <svg width="108" height="108" viewBox="0 0 100 100" fill="#0f172a" aria-label="Prototype QR Code">
    {/* Top-left finder */}
    <rect x="8" y="8" width="26" height="26" rx="2" fill="none" stroke="#0f172a" strokeWidth="5" />
    <rect x="16" y="16" width="10" height="10" rx="1" />
    {/* Top-right finder */}
    <rect x="66" y="8" width="26" height="26" rx="2" fill="none" stroke="#0f172a" strokeWidth="5" />
    <rect x="74" y="16" width="10" height="10" rx="1" />
    {/* Bottom-left finder */}
    <rect x="8" y="66" width="26" height="26" rx="2" fill="none" stroke="#0f172a" strokeWidth="5" />
    <rect x="16" y="74" width="10" height="10" rx="1" />
    {/* Data modules */}
    <rect x="42" y="8" width="6" height="6" />
    <rect x="52" y="8" width="6" height="6" />
    <rect x="42" y="18" width="6" height="12" />
    <rect x="52" y="22" width="8" height="6" />
    <rect x="8" y="42" width="10" height="6" />
    <rect x="24" y="42" width="10" height="6" />
    <rect x="42" y="38" width="12" height="6" />
    <rect x="60" y="42" width="8" height="6" />
    <rect x="74" y="42" width="18" height="6" />
    <rect x="14" y="52" width="14" height="6" />
    <rect x="36" y="52" width="8" height="10" />
    <rect x="50" y="50" width="10" height="8" />
    <rect x="68" y="52" width="10" height="6" />
    <rect x="84" y="52" width="8" height="12" />
    <rect x="42" y="68" width="8" height="8" />
    <rect x="56" y="64" width="10" height="6" />
    <rect x="72" y="68" width="8" height="10" />
    <rect x="84" y="72" width="8" height="8" />
    <rect x="42" y="84" width="14" height="8" />
    <rect x="62" y="80" width="8" height="12" />
    <rect x="76" y="84" width="16" height="8" />
  </svg>
);

export default function AgreementConfirmed() {
  const summaryRows = [
    { label: 'Request ID', value: 'REQ-2026-010' },
    { label: 'Student', value: 'Juan Dela Cruz · 2026-001' },
    { label: 'Equipment', value: 'Projector #01 · Qty 1' },
    { label: 'Submitted', value: '14 Sep 2026 · 9:20 AM' },
    { label: 'Intended dates', value: '16–18 Sep 2026' },
    { label: 'Purpose', value: 'Class Presentation' },
  ];

  const checklistItems = [
    'Bring your valid Student ID.',
    'Check the equipment condition before leaving.',
    'Report any issue immediately.',
  ];

  return (
    <div className="mobile-container">
      <main className="content-area">
        {/* Top Back Button */}
        <div className="top-nav-row">
          <button
            type="button"
            className="back-button"
            aria-label="Go back"
            onClick={() => console.log('Back clicked')}
          >
            <BackIcon />
          </button>
        </div>

        {/* Page Header */}
        <section className="page-header">
          <h1 className="page-title">Agreement Confirmed</h1>
          <p className="page-status-line">Agreement accepted</p>
          <p className="page-status-line">Awaiting collection at SSG Office.</p>
          <p className="page-meta-note">
            Admin snapshot, 15 Sep 2026: Pending review. Actual handover: Not yet recorded.
          </p>
        </section>

        {/* Card 1: Request Summary */}
        <section className="confirmed-card">
          <div className="summary-header">
            <div>
              <h2 className="card-title">Request summary</h2>
              <p className="card-subtitle">Collect at SSG Office</p>
            </div>
            <span className="status-badge accepted">Agreement accepted</span>
          </div>

          <div className="equipment-placeholder-box" aria-hidden="true" />

          <div className="summary-details-list">
            {summaryRows.map((row) => (
              <div key={row.label} className="summary-row">
                <span className="summary-label">{row.label}</span>
                <span className="summary-value">{row.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Card 2: Collect at SSG Office */}
        <section className="confirmed-card">
          <h2 className="card-title">Collect at SSG Office</h2>
          <p className="card-description">
            Agreement acceptance is not physical release. Admin must record handover before Active Borrowing.
          </p>

          <div className="checklist-container">
            {checklistItems.map((item, index) => (
              <div key={index} className="checklist-item">
                <span className="checklist-icon">
                  <LightbulbIcon />
                </span>
                <span className="checklist-text">{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Card 3: QR Prototype */}
        <section className="confirmed-card">
          <h2 className="card-title">QR · Prototype only / Nonfunctional</h2>
          <p className="card-description">
            Visual sample only. Do not use for actual collection.
          </p>

          <div className="qr-box">
            <div className="qr-graphic-wrapper">
              <QrCodeGraphic />
            </div>
            <p className="qr-caption">
              Collect in person. Admin records the physical handover before Active Borrowing.
            </p>
          </div>
        </section>

        {/* Bottom CTA Button */}
        <button
          type="button"
          className="back-requests-btn"
          onClick={() => console.log('Navigating back to My Requests')}
        >
          Back to My Requests
        </button>
      </main>
    </div>
  );
}