import React from 'react';
import './Review Request.css';

/**
 * ReviewRequest Component
 * Step 2 of 2: Review request summary before submitting for admin approval.
 */
export default function ReviewRequest({
  equipment = {
    id: 'EQ-2026-0015',
    name: 'Projector #01',
    owner: 'SSG',
    quantity: 1,
    category: 'Audio-Visual',
    imageUrl:
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
  },
  borrower = {
    name: 'Juan Dela Cruz',
    studentId: '2026-001',
  },
  requestDetails = {
    borrowingDate: '16 Sep 2026',
    returnDate: '18 Sep 2026',
    purpose: 'Class Presentation',
  },
  onBack,
  onEdit,
  onSubmit,
}) {
  const handleBack = () => {
    if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
  };

  const handleEdit = () => {
    if (onEdit) onEdit();
    else console.log('Edit request details triggered');
  };

  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit({
        equipment,
        borrower,
        ...requestDetails,
      });
    } else {
      console.log('Submitting request for admin approval:', {
        equipment,
        borrower,
        ...requestDetails,
      });
    }
  };

  return (
    <div className="review-request-container">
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
      <main className="review-content">
        {/* Page Header */}
        <header className="page-header">
          <h1 className="page-title">Review Request</h1>
          <p className="page-subtitle">Step 2 of 2 · Check before submitting</p>
        </header>

        {/* Equipment Preview Card */}
        <section className="equipment-card">
          <div className="equipment-thumb-wrapper">
            <img
              src={equipment.imageUrl}
              alt={equipment.name}
              className="equipment-thumbnail"
              loading="lazy"
            />
          </div>
          <div className="equipment-details">
            <h2 className="equipment-name">{equipment.name}</h2>
            <p className="equipment-meta">
              Equipment ID: {equipment.id} · Owner: {equipment.owner}
            </p>
            <p className="equipment-specs">
              Quantity {equipment.quantity} · {equipment.category}
            </p>
          </div>
        </section>

        {/* Request Summary Card */}
        <section className="summary-card">
          <h3 className="summary-title">Request summary</h3>

          <div className="summary-item">
            <span className="summary-label">Borrower</span>
            <p className="summary-value">
              {borrower.name} · Student ID: {borrower.studentId}
            </p>
          </div>

          <div className="summary-item">
            <span className="summary-label">Intended Borrowing Date</span>
            <p className="summary-value">{requestDetails.borrowingDate}</p>
          </div>

          <div className="summary-item">
            <span className="summary-label">Expected Return Date</span>
            <p className="summary-value">{requestDetails.returnDate}</p>
          </div>

          <div className="summary-item">
            <span className="summary-label">Purpose</span>
            <p className="summary-value">{requestDetails.purpose}</p>
          </div>
        </section>

        {/* Admin Approval Notice Callout */}
        <section className="notice-box">
          <h4 className="notice-title">Admin approval is required</h4>
          <p className="notice-desc">
            This request has not been submitted. It is not approved until an admin reviews it.
          </p>
        </section>

        {/* Action Buttons Stack */}
        <section className="action-buttons-stack">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit}
          >
            Submit Request
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleEdit}
          >
            Edit Request
          </button>
        </section>
      </main>
    </div>
  );
}
