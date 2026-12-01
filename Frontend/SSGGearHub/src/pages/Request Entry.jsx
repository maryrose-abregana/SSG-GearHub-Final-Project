import React, { useState } from 'react';
import './RequestEntry.css';

/**
 * RequestEntry Component
 * Displays detailed information about a piece of equipment (e.g., Projector #01)
 * and provides navigation actions to cancel or proceed to requesting equipment.
 */
export default function RequestEntry({
  equipment = {
    id: '01',
    name: 'Projector #01',
    owner: 'SSG',
    status: 'Available',
    category: 'Audio-Visual',
    shortDescription: 'Multimedia equipment for classroom presentations and events.',
    total: 5,
    available: 5,
    fullDescription:
      'ViewSonic PA503HD projector. Request a quantity up to the currently available stock. Approval is required before collection at the SSG Office.',
    imageUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
  },
  onBack,
  onCancel,
  onRequest,
}) {
  const handleBack = () => {
    if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
    else console.log('Request cancelled');
  };

  const handleRequest = () => {
    if (onRequest) onRequest(equipment);
    else console.log('Proceeding to request form for:', equipment.name);
  };

  return (
    <div className="request-entry-container">
      {/* Mobile Status Bar Simulation */}
      <header className="status-bar">
        <span className="status-time">8:00</span>
        <div className="status-indicators">
          <svg className="status-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L12 22l7.03-4.39C20.26 16.07 21 14.12 21 12c0-4.97-4.03-9-9-9z" opacity="0.3"/>
            <path d="M2 17h20v2H2z" />
          </svg>
          {/* Signal / Wifi / Battery */}
          <div className="status-symbols">
            <span className="icon-signal">📶</span>
            <span className="icon-wifi">ᯤ</span>
            <span className="icon-battery">🪫</span>
          </div>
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
      <main className="entry-content">
        {/* Header Summary Card */}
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
            <h1 className="equipment-title">{equipment.name}</h1>
            <p className="equipment-owner">Owner: {equipment.owner}</p>
            <div className="summary-meta-row">
              <span className={`status-badge status-${equipment.status.toLowerCase()}`}>
                {equipment.status}
              </span>
              <span className="category-meta">
                Category: {equipment.category}
              </span>
            </div>
          </div>
        </section>

        {/* Detailed Information Card */}
        <section className="details-card">
          <h2 className="section-title">Equipment details</h2>
          <p className="section-subtitle">{equipment.shortDescription}</p>

          <div className="details-grid">
            <div className="grid-item">
              <span className="label">Category</span>
              <span className="value bold">{equipment.category}</span>
            </div>
            <div className="grid-item">
              <span className="label">Owner</span>
              <span className="value bold">{equipment.owner}</span>
            </div>
            <div className="grid-item">
              <span className="label">Total</span>
              <span className="value stat-number">{equipment.total}</span>
            </div>
            <div className="grid-item">
              <span className="label">Available</span>
              <span className="value stat-number">{equipment.available}</span>
            </div>
          </div>

          <div className="description-section">
            <span className="label">Description</span>
            <p className="description-text">{equipment.fullDescription}</p>
          </div>
        </section>

        {/* Bottom Actions */}
        <section className="action-buttons-group">
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleRequest}
          >
            Request Equipment
          </button>
        </section>

        <p className="helper-hint">
          Next: complete your request form, then review before submitting.
        </p>
      </main>
    </div>
  );
}
