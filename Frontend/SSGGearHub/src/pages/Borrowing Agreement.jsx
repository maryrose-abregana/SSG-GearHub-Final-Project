import React, { useState } from 'react';
import './Borrowing Agreement.css';

// Header & Section SVG Icons
const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"></line>
    <polyline points="12 19 5 12 12 5"></polyline>
  </svg>
);

const CheckCircleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="9 12 11.5 14.5 15.5 9.5"></polyline>
  </svg>
);

const WarningTriangleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#dc2626" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
    <line x1="12" y1="9" x2="12" y2="13" stroke="#ffffff" strokeWidth="2"></line>
    <line x1="12" y1="17" x2="12.01" y2="17" stroke="#ffffff" strokeWidth="2"></line>
  </svg>
);

const ClockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
);

const WrenchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
  </svg>
);

const LostItemIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
  </svg>
);

// Bottom Navigation SVG Icons
const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const BrowseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const RequestsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);

const NotificationsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>
);

const ProfileIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

export default function BorrowingAgreement() {
  const [isAgreed, setIsAgreed] = useState(false);
  const [activeTab, setActiveTab] = useState('My Requests');

  const handleContinue = () => {
    if (!isAgreed) return;
    console.log('Borrowing Agreement accepted for REQ-2026-010');
  };

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <header className="status-bar">
        <span className="status-time">8:00</span>
        <div className="status-icons">
          <span className="signal-bars"></span>
          <span className="wifi-icon"></span>
          <span className="battery-icon"></span>
        </div>
      </header>

      {/* Top Navigation Header */}
      <div className="top-header">
        <button
          type="button"
          className="back-button"
          aria-label="Go back"
          onClick={() => console.log('Back clicked')}
        >
          <BackIcon />
        </button>
        <h1 className="header-title">Borrowing Agreement</h1>
      </div>

      {/* Main Content Area */}
      <main className="content-area">
        {/* Card 1: Admin Snapshot */}
        <section className="agreement-card">
          <div className="snapshot-header">
            <div className="snapshot-title-group">
              <h2 className="card-title">Admin snapshot · 15 Sep 2026</h2>
              <p className="snapshot-subtitle">
                Pending review for Juan Dela Cruz · REQ-2026-010
              </p>
            </div>
            <span className="status-badge pending">Pending review</span>
          </div>

          <div className="snapshot-details-box">
            <div className="detail-row">
              <span className="detail-label">Student</span>
              <span className="detail-value">Juan Dela Cruz</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Request</span>
              <span className="detail-value">REQ-2026-010</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Submitted</span>
              <span className="detail-value">14 Sep 2026 · 9:20 AM</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Intended dates</span>
              <span className="detail-value">16–18 Sep 2026</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Purpose</span>
              <span className="detail-value">Class Presentation</span>
            </div>
          </div>
        </section>

        {/* Card 2: Equipment Summary */}
        <section className="agreement-card equipment-summary-card">
          <div className="equipment-thumb-wrapper">
            <img
              src="https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=300&q=80"
              alt="Projector #01"
              className="equipment-thumb"
            />
          </div>
          <div className="equipment-info">
            <h2 className="equipment-name">Projector #01</h2>
            <p className="equipment-meta">
              Qty 1 · Class Presentation · Submitted 14 Sep 2026 9:20 AM
            </p>
            <span className="status-badge approved">Approved</span>
          </div>
        </section>

        {/* Card 3: Your Responsibilities */}
        <section className="agreement-card">
          <h2 className="card-title">Your Responsibilities</h2>
          <ul className="info-list">
            <li className="info-list-item">
              <span className="list-icon">
                <CheckCircleIcon />
              </span>
              <span className="list-text">
                Use the equipment properly and for academic purpose only.
              </span>
            </li>
            <li className="info-list-item">
              <span className="list-icon">
                <CheckCircleIcon />
              </span>
              <span className="list-text">
                Return it on or before the scheduled due date.
              </span>
            </li>
            <li className="info-list-item">
              <span className="list-icon">
                <CheckCircleIcon />
              </span>
              <span className="list-text">
                Report any damage, malfunction, or issue immediately.
              </span>
            </li>
          </ul>
        </section>

        {/* Card 4: Possible Penalties */}
        <section className="agreement-card">
          <div className="penalties-header">
            <WarningTriangleIcon />
            <h2 className="card-title">Possible Penalties</h2>
          </div>
          <ul className="info-list">
            <li className="info-list-item">
              <span className="list-icon">
                <ClockIcon />
              </span>
              <span className="list-text">
                Late Return · Any penalty requires SSG review under the applicable approved policy; no automatic charge.
              </span>
            </li>
            <li className="info-list-item">
              <span className="list-icon">
                <WrenchIcon />
              </span>
              <span className="list-text">
                Damaged Equipment · Damage will be assessed by the SSG before any charge.
              </span>
            </li>
            <li className="info-list-item">
              <span className="list-icon">
                <LostItemIcon />
              </span>
              <span className="list-text">
                Lost Equipment · Replacement or payment may be required based on the item’s assessed value.
              </span>
            </li>
          </ul>
        </section>

        {/* Card 5: Acceptance */}
        <section className="agreement-card">
          <h2 className="card-title">Acceptance</h2>
          <p className="acceptance-note">
            Acceptance is not physical release. Collect at SSG Office and complete admin records handover before Active Borrowing.
          </p>

          <label className="checkbox-row">
            <input
              type="checkbox"
              className="agreement-checkbox"
              checked={isAgreed}
              onChange={(e) => setIsAgreed(e.target.checked)}
            />
            <span className="checkbox-label">
              I have read and agree to the Borrowing Agreement and accept responsibility for the equipment.
            </span>
          </label>

          <button
            type="button"
            className={`continue-button ${!isAgreed ? 'disabled' : ''}`}
            disabled={!isAgreed}
            onClick={handleContinue}
          >
            I Agree and Continue
          </button>
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <button
          type="button"
          className={`nav-item ${activeTab === 'Home' ? 'active' : ''}`}
          onClick={() => setActiveTab('Home')}
        >
          <HomeIcon />
          <span>Home</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === 'Browse' ? 'active' : ''}`}
          onClick={() => setActiveTab('Browse')}
        >
          <BrowseIcon />
          <span>Browse</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === 'My Requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('My Requests')}
        >
          <RequestsIcon />
          <span>My Requests</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === 'Notifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('Notifications')}
        >
          <NotificationsIcon />
          <span>Notifications</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === 'Profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('Profile')}
        >
          <ProfileIcon />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}