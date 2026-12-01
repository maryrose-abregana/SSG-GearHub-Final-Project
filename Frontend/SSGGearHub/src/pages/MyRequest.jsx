import { useState } from 'react';
import ProjectorImage from '../assets/Projector.svg';

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const BrowseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const RequestsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

const NotificationsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const ProfileIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const SignalIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 17h2v3H4v-3Zm5-4h2v7H9v-7Zm5-4h2v11h-2V9Zm5-4h2v15h-2V5Z" fill="currentColor" />
  </svg>
);

const WifiIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M5 10.5a10 10 0 0 1 14 0" />
    <path d="M8.5 14a5 5 0 0 1 7 0" />
    <circle cx="12" cy="17.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const BatteryIcon = () => (
  <svg width="20" height="16" viewBox="0 0 24 16" fill="none" aria-hidden="true">
    <rect x="1" y="3" width="18" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <rect x="3.5" y="5.5" width="13" height="5" rx="1" fill="currentColor" />
    <path d="M21 6v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const initialRequestsData = [
  {
    id: 'REQ-2026-010',
    title: 'Projector #01',
    status: 'Pending review',
    categoryTab: 'Pending',
    quantity: 1,
    purpose: 'Class Presentation',
    submittedAt: '14 Sep 2026 · 9:20 AM',
    intendedDates: '16–18 Sep 2026 · Due 18 Sep',
    imageUrl: ProjectorImage,
  },
];

const filters = ['Pending', 'Active Borrowings', 'Return Pending', 'History'];

export default function MyRequest({ onNavigate }) {
  const [activeFilter, setActiveFilter] = useState('Pending');
  const filteredRequests = initialRequestsData.filter(
    (request) => request.categoryTab === activeFilter
  );

  return (
    <div className="mobile-container my-request-page">
      <header className="status-bar">
        <span className="status-time">8:00</span>
        <div className="status-icons" aria-hidden="true">
          <SignalIcon />
          <WifiIcon />
          <BatteryIcon />
        </div>
      </header>

      <header className="top-header">
        <button
          type="button"
          className="back-button"
          aria-label="Go back"
          onClick={() => onNavigate?.('home')}
        >
          <BackIcon />
        </button>
        <h1 className="header-title">My Requests</h1>
      </header>

      <main className="content-area">
        <section className="filter-grid" aria-label="Filter requests">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`filter-pill${activeFilter === filter ? ' active' : ''}`}
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </section>

        <p className="summary-text">
          15 Sep 2026 · {filteredRequests.length} {activeFilter.toLowerCase()} request
          {filteredRequests.length === 1 ? '' : 's'}
        </p>

        <section className="request-list" aria-label={`${activeFilter} requests`}>
          {filteredRequests.length > 0 ? filteredRequests.map((request) => (
            <article key={request.id} className="request-card">
              <header className="card-header">
                <div className="card-header-left">
                  <span className="request-id">{request.id}</span>
                  <h2 className="request-title">{request.title}</h2>
                  <span className="status-badge pending">{request.status}</span>
                </div>
                <div className="card-thumb-wrapper">
                  <img src={request.imageUrl} alt={request.title} className="card-thumb" />
                </div>
              </header>

              <div className="card-details">
                <p className="detail-primary">
                  Quantity {request.quantity} · {request.purpose}
                </p>
                <p className="detail-secondary">Submitted {request.submittedAt}</p>
                <p className="detail-secondary">Intended {request.intendedDates}</p>
              </div>

              <button
                type="button"
                className="view-details-btn"
                onClick={() => console.log('Viewing details for:', request.id)}
              >
                View Details
              </button>
            </article>
          )) : (
            <p className="empty-state">No {activeFilter.toLowerCase()} requests.</p>
          )}
        </section>

        <p className="info-note">
          After approval, your request remains here as Awaiting collection until the equipment is physically released.
        </p>
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('home')}
        >
          <HomeIcon />
          <span>Home</span>
        </button>
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('browse')}
        >
          <BrowseIcon />
          <span>Browse</span>
        </button>
        <button
          type="button"
          className="nav-item active"
          aria-current="page"
        >
          <RequestsIcon />
          <span>My Requests</span>
        </button>
        <button
            type="button"
            className="nav-item"
            onClick={() => onNavigate?.('notifications')}
            >
            <NotificationsIcon />
            <span>Notifications</span>
        </button>
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('profile')}
        >
          <ProfileIcon />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
