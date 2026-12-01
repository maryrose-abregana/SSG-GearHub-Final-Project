import React, { useState } from 'react';
import './Complete Request Form.css';

/**
 * CompleteRequestForm Component
 * Step 1 of 2: Allows the borrower to enter quantity, borrowing/return dates,
 * and purpose for requesting equipment.
 */
export default function CompleteRequestForm({
  equipment = {
    id: 'EQ-2026-0015',
    name: 'Projector #01',
    owner: 'SSG',
    available: 5,
    imageUrl:
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
  },
  borrower = {
    name: 'Juan Dela Cruz',
    studentId: '2026-001',
  },
  initialValues = {
    quantity: 1,
    borrowingDate: '16 Sep 2026',
    returnDate: '18 Sep 2026',
    purpose: 'Class Presentation',
  },
  onBack,
  onCancel,
  onReview,
}) {
  const [quantity, setQuantity] = useState(initialValues.quantity);
  const [borrowingDate, setBorrowingDate] = useState(initialValues.borrowingDate);
  const [returnDate, setReturnDate] = useState(initialValues.returnDate);
  const [purpose, setPurpose] = useState(initialValues.purpose);

  const handleBack = () => {
    if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
    else console.log('Request cancelled');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = {
      equipment,
      borrower,
      quantity: Number(quantity),
      borrowingDate,
      returnDate,
      purpose,
    };
    if (onReview) onReview(formData);
    else console.log('Proceeding to review request:', formData);
  };

  return (
    <div className="complete-request-container">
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

      {/* Main Content */}
      <main className="form-content">
        {/* Page Header */}
        <header className="page-header">
          <h1 className="page-title">Request equipment</h1>
          <p className="page-subtitle">Step 1 of 2 · Enter your request</p>
        </header>

        {/* Equipment Summary Card */}
        <section className="summary-card">
          <div className="equipment-thumb-wrapper">
            <img
              src={equipment.imageUrl}
              alt={equipment.name}
              className="equipment-thumbnail"
              loading="lazy"
            />
          </div>
          <div className="summary-details">
            <h2 className="equipment-title">{equipment.name}</h2>
            <p className="equipment-meta">
              Equipment ID: {equipment.id} · Owner: {equipment.owner}
            </p>
            <p className="equipment-availability">
              Available · {equipment.available} units
            </p>
          </div>
        </section>

        {/* Request Form Card */}
        <form className="request-form-card" onSubmit={handleSubmit}>
          {/* Borrower Info */}
          <div className="borrower-section">
            <span className="field-label-muted">Borrower</span>
            <p className="borrower-name">{borrower.name}</p>
            <p className="borrower-id">Student ID: {borrower.studentId}</p>
          </div>

          <p className="required-note">* Required fields</p>

          {/* Quantity */}
          <div className="form-group">
            <label htmlFor="quantity" className="form-label">
              Quantity <span className="required-asterisk">*</span>
            </label>
            <input
              id="quantity"
              type="number"
              min={1}
              max={equipment.available}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="form-input"
              required
            />
            <span className="field-helper">
              {equipment.available} available · Enter a whole number from 1–{equipment.available}.
            </span>
          </div>

          {/* Intended Borrowing Date */}
          <div className="form-group">
            <label htmlFor="borrowingDate" className="form-label">
              Intended Borrowing Date <span className="required-asterisk">*</span>
            </label>
            <div className="input-with-icon">
              <svg
                className="input-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <input
                id="borrowingDate"
                type="text"
                value={borrowingDate}
                onChange={(e) => setBorrowingDate(e.target.value)}
                className="form-input has-icon"
                required
              />
            </div>
          </div>

          {/* Expected Return Date */}
          <div className="form-group">
            <label htmlFor="returnDate" className="form-label">
              Expected Return Date <span className="required-asterisk">*</span>
            </label>
            <div className="input-with-icon">
              <svg
                className="input-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <input
                id="returnDate"
                type="text"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="form-input has-icon"
                required
              />
            </div>
            <span className="field-helper">
              Return date must be on or after borrowing date.
            </span>
          </div>

          {/* Purpose */}
          <div className="form-group">
            <label htmlFor="purpose" className="form-label">
              Purpose <span className="required-asterisk">*</span>
            </label>
            <input
              id="purpose"
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="form-input"
              required
            />
          </div>

          {/* Review Hint & Actions */}
          <p className="review-hint">
            Review your details before submitting. Your request will be sent to an admin for review.
          </p>

          <div className="action-buttons-stack">
            <button type="submit" className="btn btn-primary">
              Review Request
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleCancel}
            >
              Cancel
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
