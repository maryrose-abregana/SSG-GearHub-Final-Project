import { useEffect, useState } from 'react';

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

const initialRequestsData = [];

const filters = ['Pending', 'Active Borrowings', 'Return Pending', 'History'];

export default function MyRequest({ onNavigate, submittedRequest }) {
  const [activeFilter, setActiveFilter] = useState('Pending');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [, setClockTick] = useState(0);
  useEffect(() => {
    if (activeFilter !== 'Pending' || !submittedRequest) return undefined;
    const intervalId = window.setInterval(() => {
      setClockTick((tick) => tick + 1);
    }, 30000);
    return () => window.clearInterval(intervalId);
  }, [activeFilter, submittedRequest]);
  const filteredRequests = initialRequestsData.filter(
    (request) => request.categoryTab === activeFilter
  );
  const formatRequestDate = (dateValue) => {
    if (!dateValue) return '';
    const [year, month, day] = dateValue.split('-').map(Number);
    if (!year || !month || !day) return dateValue;
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(year, month - 1, day));
  };

  const formatSubmittedExact = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const dateText = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
    const timeText = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
    return `${dateText} • ${timeText}`;
  };

  const formatSubmittedRelative = (timestamp) => {
    if (!timestamp) return '';
    const elapsedMinutes = Math.max(
      0,
      Math.floor((new Date().getTime() - new Date(timestamp).getTime()) / 60000)
    );
    if (elapsedMinutes < 1) return 'Submitted just now';
    if (elapsedMinutes < 60) {
      return `Submitted ${elapsedMinutes} minute${elapsedMinutes === 1 ? '' : 's'} ago`;
    }
    const elapsedHours = Math.floor(elapsedMinutes / 60);
    if (elapsedHours < 24) {
      return `Submitted ${elapsedHours} hour${elapsedHours === 1 ? '' : 's'} ago`;
    }
    const elapsedDays = Math.floor(elapsedHours / 24);
    return `Submitted ${elapsedDays} day${elapsedDays === 1 ? '' : 's'} ago`;
  };

  return (
    <div className="mobile-container my-request-page">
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
          {filteredRequests.length + (activeFilter === 'Pending' && submittedRequest ? 1 : 0)}{' '}
          {activeFilter.toLowerCase()} request
          {filteredRequests.length + (activeFilter === 'Pending' && submittedRequest ? 1 : 0) === 1 ? '' : 's'}
        </p>

        <section className="request-list" aria-label={`${activeFilter} requests`}>
          {activeFilter === 'Pending' && submittedRequest && (
            <article className="request-card submitted-request-card">
              <header className="card-header">
                <div className="card-header-left">
                  {submittedRequest.id && (
                    <span className="request-id">{submittedRequest.id}</span>
                  )}
                  <h2 className="request-title">{submittedRequest.equipmentName}</h2>
                  <span className="status-badge pending">Pending Review</span>
                </div>
                {submittedRequest.equipmentImageUrl && (
                  <div className="card-thumb-wrapper">
                    <img
                      src={submittedRequest.equipmentImageUrl}
                      alt={submittedRequest.equipmentName}
                      className="card-thumb"
                    />
                  </div>
                )}
              </header>

              <div className="card-details">
                <div className="submitted-time-details">
                  <p className="detail-primary">{formatSubmittedRelative(submittedRequest.submittedAt)}</p>
                  <p className="detail-secondary">{formatSubmittedExact(submittedRequest.submittedAt)}</p>
                </div>
                <p className="detail-primary">
                  Quantity {submittedRequest.quantity} · {submittedRequest.purpose}
                </p>
                <p className="detail-secondary">
                  Intended {formatRequestDate(submittedRequest.borrowingDate)} – {formatRequestDate(submittedRequest.expectedReturnDate)}
                </p>
              </div>

              {detailsOpen && (
                <div className="pending-view-details">
                  {submittedRequest.requesterName && (
                    <p><span>Requester</span>{submittedRequest.requesterName}</p>
                  )}
                  {submittedRequest.requesterStudentId && (
                    <p><span>Student ID</span>{submittedRequest.requesterStudentId}</p>
                  )}
                  <p><span>Equipment</span>{submittedRequest.equipmentName}</p>
                  <p><span>Quantity</span>{submittedRequest.quantity}</p>
                  <p><span>Purpose</span>{submittedRequest.purpose}</p>
                </div>
              )}

              <button
                type="button"
                className="view-details-btn"
                aria-expanded={detailsOpen}
                onClick={() => setDetailsOpen((open) => !open)}
              >
                {detailsOpen ? 'Hide Details' : 'View Details'}
              </button>
            </article>
          )}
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
          )) : (!(activeFilter === 'Pending' && submittedRequest) && (
            <p className="empty-state">No {activeFilter.toLowerCase()} requests.</p>
          ))}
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
