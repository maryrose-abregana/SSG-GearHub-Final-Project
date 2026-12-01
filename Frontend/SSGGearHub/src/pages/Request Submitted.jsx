import React from 'react';
import './Request Submitted.css';

/**
 * RequestSubmitted Component
 * Success confirmation screen displayed after a request has been submitted for admin review.
 */
export default function RequestSubmitted({
  request = {
    id: 'REQ-2026-010',
    submittedAt: '14 Sep 2026 · 9:20 AM',
    requester: 'Juan Dela Cruz',
    equipmentName: 'Projector #01',
    quantity: 1,
    intendedDates: '16 Sep 2026 – 18 Sep 2026',
    purpose: 'Class Presentation',
    status: 'Pending Review',
    statusStep: 'Next step: Admin review',
  },
  equipment = {
    name: 'Projector #01',
    qtyRequested: 1,
    total: 5,
    available: 5,
    reserved: 0,
    borrowed: 0,
    imageUrl:
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
  },
  onBack,
  onViewDetails,
}) {
  const handleBack = () => {
    if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
  };

  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails({ request, equipment });
    } else {
      console.log('Viewing request details:', { request, equipment });
    }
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

      {/* Top Navigation */}
      <nav className="top-nav">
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
      </nav>

      {/* Main Content Area */}
      <main className="submitted-content">
        {/* Success Confirmation Header */}
        <section className="success-header">
          <div className="success-icon-badge" aria-hidden="true">
            <svg
              className="check-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="success-title">Request Submitted!</h1>
          <p className="success-subtitle">
            Your request has been successfully submitted for admin review.
          </p>
        </section>

        {/* Request Summary Card */}
        <section className="summary-card">
          <div className="card-header-row">
            <h2 className="card-heading">Request summary</h2>
            <span className="badge-pending-review">{request.status}</span>
          </div>

          <div className="summary-rows-list">
            <div className="summary-row">
              <span className="summary-label">Request ID</span>
              <span className="summary-value bold">{request.id}</span>
            </div>

            <div className="summary-row">
              <span className="summary-label">Submitted</span>
              <span className="summary-value bold">{request.submittedAt}</span>
            </div>

            <div className="summary-row">
              <span className="summary-label">Requester</span>
              <span className="summary-value bold">{request.requester}</span>
            </div>

            <div className="summary-row">
              <span className="summary-label">Equipment + Qty</span>
              <span className="summary-value bold">
                {request.equipmentName} · qty {request.quantity}
              </span>
            </div>

            <div className="summary-row">
              <span className="summary-label">Intended dates</span>
              <span className="summary-value bold">{request.intendedDates}</span>
            </div>

            <div className="summary-row">
              <span className="summary-label">Purpose</span>
              <span className="summary-value bold">{request.purpose}</span>
            </div>
          </div>
        </section>

        {/* Equipment Stats Preview Card */}
        <section className="equipment-status-card">
          <div className="equipment-thumb-wrapper">
            <img
              src={equipment.imageUrl}
              alt={equipment.name}
              className="equipment-thumbnail"
              loading="lazy"
            />
          </div>
          <div className="equipment-info-column">
            <h3 className="equipment-name">{equipment.name}</h3>
            <p className="equipment-qty-note">qty {equipment.qtyRequested} requested</p>

            <div className="stats-badges-grid">
              <span className="stat-pill stat-total">Total {equipment.total}</span>
              <span className="stat-pill stat-available">Available {equipment.available}</span>
              <span className="stat-pill stat-reserved">Reserved {equipment.reserved}</span>
              <span className="stat-pill stat-borrowed">Borrowed {equipment.borrowed}</span>
            </div>
          </div>
        </section>

        {/* Request Status Callout Card */}
        <section className="status-flow-card">
          <h2 className="card-heading">Request Status</h2>
          <div className="status-flow-item">
            <div className="status-icon-box" aria-hidden="true">
              <svg
                className="document-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <line x1="10" y1="9" x2="8" y2="9" />
              </svg>
            </div>
            <div className="status-flow-details">
              <p className="status-title-text">{request.status}</p>
              <p className="status-step-text">{request.statusStep}</p>
            </div>
          </div>
        </section>

        {/* Primary CTA Button */}
        <footer className="action-footer">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleViewDetails}
          >
            View Request Details
          </button>
        </footer>
      </main>
    </div>
  );
}
