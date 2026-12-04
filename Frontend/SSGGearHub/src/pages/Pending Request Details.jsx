import React from 'react';
import './Pending Request Details.css';

/**
 * PendingRequestDetails Component
 * Displays full details of a pending equipment borrowing request.
 */
export default function PendingRequestDetails({
  request = {
    id: 'REQ-2026-010',
    status: 'Pending Review',
    statusMessage: 'REQ-2026-010 is waiting for admin review.',
    submittedAt: '14 Sep 2026 · 9:20 AM',
    borrowingDate: '16 Sep 2026',
    returnDate: '18 Sep 2026',
    purpose: 'Class Presentation',
  },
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
  activeTab = 'my-requests',
  onBack,
  onBackToRequests,
  onNavigate,
}) {
  const handleBack = () => {
    if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
  };

  const handleBackToRequests = () => {
    if (onBackToRequests) onBackToRequests();
    else console.log('Navigating back to My Requests');
  };

  const handleNavClick = (tab) => {
    if (onNavigate) onNavigate(tab);
    else console.log('Navigate to tab:', tab);
  };

  return (
    <div className="pending-details-container">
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
      <main className="details-content">
        {/* Page Header */}
        <header className="page-header">
          <h1 className="page-title">Request details</h1>
          <div className="status-badge-row">
            <span className="badge-pending-review">{request.status}</span>
          </div>
          <p className="page-subtitle">{request.statusMessage}</p>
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
            <span className="summary-label">Request ID</span>
            <p className="summary-value">{request.id}</p>
          </div>

          <div className="summary-item">
            <span className="summary-label">Borrower</span>
            <p className="summary-value">
              {borrower.name} · Student ID: {borrower.studentId}
            </p>
          </div>

          <div className="summary-item">
            <span className="summary-label">Submitted</span>
            <p className="summary-value">{request.submittedAt}</p>
          </div>

          <div className="summary-item">
            <span className="summary-label">Intended Borrowing Date</span>
            <p className="summary-value">{request.borrowingDate}</p>
          </div>

          <div className="summary-item">
            <span className="summary-label">Expected Return Date</span>
            <p className="summary-value">{request.returnDate}</p>
          </div>

          <div className="summary-item">
            <span className="summary-label">Purpose</span>
            <p className="summary-value">{request.purpose}</p>
          </div>
        </section>

        {/* What Happens Next Notice */}
        <section className="notice-box">
          <h4 className="notice-title">What happens next?</h4>
          <p className="notice-desc">
            Your request is not yet approved. Wait for the admin review before collecting equipment.
          </p>
        </section>

        {/* Secondary Action Button */}
        <section className="action-footer">
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleBackToRequests}
          >
            Back to My Requests
          </button>
        </section>
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="bottom-nav" aria-label="Main navigation">
        <button
          type="button"
          className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => handleNavClick('home')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span className="nav-label">Home</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'browse' ? 'active' : ''}`}
          onClick={() => handleNavClick('browse')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span className="nav-label">Browse</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'my-requests' ? 'active' : ''}`}
          onClick={() => handleNavClick('my-requests')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          <span className="nav-label">My Requests</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`}
          onClick={() => handleNavClick('notifications')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="nav-label">Notifications</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => handleNavClick('profile')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span className="nav-label">Profile</span>
        </button>
      </nav>
    </div>
  );
}
