import React from 'react';
import './Return Equipment.css';

/**
 * ReturnEquipment Component
 * Confirmation screen for submitting a return request for borrowed equipment.
 */
export default function ReturnEquipment({
  equipment = {
    name: 'Projector #01',
    quantity: 1,
    dueDate: '18 Sep 2026',
    requestId: 'REQ-2026-010',
    imageUrl:
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
  },
  noticeText = 'Bring all equipment and accessories to SSG Office. Admin receipt, inspection and confirmation are required before Completed.',
  footerLines = [
    'Simulated future stage · Intended 16–18 Sep 2026.',
    'Admin snapshot, 15 Sep 2026: Pending review.',
    'Actual return: Not yet recorded.',
  ],
  onBack,
  onConfirmReturn,
  onCancel,
}) {
  const handleBack = () => {
    if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
  };

  const handleConfirm = () => {
    if (onConfirmReturn) onConfirmReturn(equipment);
    else console.log('Return requested for:', equipment.requestId);
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
    else handleBack();
  };

  return (
    <div className="return-equipment-container">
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

        <h1 className="page-title">Request Return</h1>
      </nav>

      {/* Main Content */}
      <main className="return-equipment-content">
        {/* Hero Icon & Prompt */}
        <section className="prompt-header">
          <div className="prompt-icon-circle" aria-hidden="true">
            <svg
              className="prompt-icon"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11zm-8.5-2.5l-3.5-3.5 1.4-1.4 2.1 2.1 4.6-4.6 1.4 1.4-6 6z" />
            </svg>
          </div>

          <h2 className="prompt-title">Request a return?</h2>
          <p className="prompt-subtitle">
            Submit a return request for {equipment.name}?
          </p>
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
            <p className="equipment-meta">Due {equipment.dueDate}</p>
            <p className="equipment-meta">{equipment.requestId}</p>
          </div>
        </section>

        {/* Amber Notice Box */}
        {noticeText && (
          <section className="notice-box" role="note">
            <p className="notice-text">{noticeText}</p>
          </section>
        )}

        {/* Action Buttons */}
        <section className="actions-stack">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleConfirm}
          >
            Request Return
          </button>

          <button
            type="button"
            className="btn btn-outline"
            onClick={handleCancel}
          >
            Cancel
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
