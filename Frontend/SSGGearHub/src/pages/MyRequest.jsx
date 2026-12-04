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
  const [selectedPendingRequest, setSelectedPendingRequest] = useState(null);
  const [selectedActiveRequest, setSelectedActiveRequest] = useState(null);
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
          aria-label={selectedActiveRequest ? 'Back to Active Borrowings' : selectedPendingRequest ? 'Back to Pending Requests' : 'Go back'}
          onClick={() => {
            if (selectedActiveRequest) {
              setSelectedActiveRequest(null);
              setActiveFilter('Active Borrowings');
            } else if (selectedPendingRequest) {
              setSelectedPendingRequest(null);
            } else {
              onNavigate?.('home');
            }
          }}
        >
          <BackIcon />
        </button>
        <h1 className="header-title">My Requests</h1>
      </header>

      <main className="content-area">
        {/* =========================================================
            MY REQUESTS MAIN SECTION
        ========================================================= */}
        {selectedActiveRequest ? (
          /* Navigation and view-switching logic for Active Borrowings details */
          <>
            {/* =========================================================
                ACTIVE BORROWINGS DETAILS SECTION
            ========================================================= */}
            <section className="active-details-view" aria-labelledby="active-details-title">
              <header className="active-details-header">
                <h1 id="active-details-title">Borrowing details</h1>
                <span className="active-details-status">Active Borrowing</span>
              </header>

              <section className="active-details-equipment">
                {selectedActiveRequest.equipmentImageUrl && (
                  <div className="active-details-equipment-image">
                    <img
                      src={selectedActiveRequest.equipmentImageUrl}
                      alt={selectedActiveRequest.equipmentName || selectedActiveRequest.title}
                    />
                  </div>
                )}
                <div className="active-details-equipment-info">
                  <h2>{selectedActiveRequest.equipmentName || selectedActiveRequest.title}</h2>
                  {selectedActiveRequest.category && (
                    <p>Category: {selectedActiveRequest.category}</p>
                  )}
                  {selectedActiveRequest.quantity !== undefined && (
                    <p>Quantity {selectedActiveRequest.quantity}</p>
                  )}
                </div>
              </section>

              <section className="active-details-summary">
                <h2>Borrowing summary</h2>
                <dl>
                  {selectedActiveRequest.id && (
                    <div>
                      <dt>Request ID</dt>
                      <dd>{selectedActiveRequest.id}</dd>
                    </div>
                  )}
                  {selectedActiveRequest.requesterName && (
                    <div>
                      <dt>Borrower</dt>
                      <dd>
                        {selectedActiveRequest.requesterName}
                        {selectedActiveRequest.requesterStudentId && ` · Student ID: ${selectedActiveRequest.requesterStudentId}`}
                      </dd>
                    </div>
                  )}
                  {selectedActiveRequest.borrowingDate && (
                    <div>
                      <dt>Borrowing Date</dt>
                      <dd>{formatRequestDate(selectedActiveRequest.borrowingDate)}</dd>
                    </div>
                  )}
                  {selectedActiveRequest.expectedReturnDate && (
                    <div>
                      <dt>Expected Return Date</dt>
                      <dd>{formatRequestDate(selectedActiveRequest.expectedReturnDate)}</dd>
                    </div>
                  )}
                  {selectedActiveRequest.purpose && (
                    <div>
                      <dt>Purpose</dt>
                      <dd>{selectedActiveRequest.purpose}</dd>
                    </div>
                  )}
                </dl>
              </section>

              <button
                type="button"
                className="active-details-back"
                onClick={() => {
                  setSelectedActiveRequest(null);
                  setActiveFilter('Active Borrowings');
                }}
              >
                Back to Active Borrowings
              </button>
            </section>
          </>
        ) : selectedPendingRequest ? (
          /* Navigation or view-switching logic between the Pending Request list and details */
          <>
            {/* =========================================================
                PENDING REQUEST DETAILS SECTION
            ========================================================= */}
            <section className="pending-details-view" aria-labelledby="pending-details-title">
              <header className="pending-details-header">
                <h1 id="pending-details-title">Request details</h1>
                <span className="pending-details-status">Pending Review</span>
                <p>{selectedPendingRequest.id} is waiting for admin review.</p>
              </header>

              <section className="pending-details-equipment">
                {selectedPendingRequest.equipmentImageUrl && (
                  <div className="pending-details-equipment-image">
                    <img
                      src={selectedPendingRequest.equipmentImageUrl}
                      alt={selectedPendingRequest.equipmentName}
                    />
                  </div>
                )}
                <div className="pending-details-equipment-info">
                  <h2>{selectedPendingRequest.equipmentName}</h2>
                  <p>Equipment ID: EQ-{String(selectedPendingRequest.equipmentId).padStart(6, '0')} · Owner: SSG</p>
                  <p>Quantity {selectedPendingRequest.quantity} · {selectedPendingRequest.category || 'Equipment'}</p>
                </div>
              </section>

              <section className="pending-details-summary">
                <h2>Request summary</h2>
                <dl>
                  <div>
                    <dt>Request ID</dt>
                    <dd>{selectedPendingRequest.id}</dd>
                  </div>
                  <div>
                    <dt>Borrower</dt>
                    <dd>{selectedPendingRequest.requesterName || 'Student'} · Student ID: {selectedPendingRequest.requesterStudentId || 'Not provided'}</dd>
                  </div>
                  <div>
                    <dt>Submitted</dt>
                    <dd>{formatSubmittedExact(selectedPendingRequest.submittedAt)}</dd>
                  </div>
                  <div>
                    <dt>Intended Borrowing Date</dt>
                    <dd>{formatRequestDate(selectedPendingRequest.borrowingDate)}</dd>
                  </div>
                  <div>
                    <dt>Expected Return Date</dt>
                    <dd>{formatRequestDate(selectedPendingRequest.expectedReturnDate)}</dd>
                  </div>
                  <div>
                    <dt>Purpose</dt>
                    <dd>{selectedPendingRequest.purpose}</dd>
                  </div>
                </dl>
              </section>

              <section className="pending-details-notice">
                <h2>What happens next?</h2>
                <p>Your request is not yet approved. Wait for the admin review before collecting equipment.</p>
              </section>

              <button
                type="button"
                className="pending-details-back"
                onClick={() => setSelectedPendingRequest(null)}
              >
                Back to My Requests
              </button>
            </section>
          </>
        ) : (
          <>
            <section className="filter-grid" aria-label="Filter requests">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`filter-pill${activeFilter === filter ? ' active' : ''}`}
                  aria-pressed={activeFilter === filter}
                  onClick={() => {
                    setSelectedPendingRequest(null);
                    setSelectedActiveRequest(null);
                    setActiveFilter(filter);
                  }}
                >
                  {filter}
                </button>
              ))}
            </section>

            {activeFilter === 'Active Borrowings' ? (
              <section className="active-borrowings-list" aria-label="Active Borrowings requests">
                {/* =========================================================
                    ACTIVE BORROWINGS SECTION
                ========================================================= */}
                {filteredRequests.length > 0 ? filteredRequests.map((request) => (
                  <article key={request.id} className="active-borrowing-card">
                    <header className="active-borrowing-card-header">
                      {request.id && <span className="request-id">{request.id}</span>}
                      <h2>{request.equipmentName || request.title}</h2>
                      <span className="active-borrowing-status">Active Borrowing</span>
                    </header>
                    <div className="active-borrowing-card-details">
                      {request.quantity !== undefined && <p>Quantity {request.quantity}</p>}
                      {request.borrowingDate && <p>Borrowed {formatRequestDate(request.borrowingDate)}</p>}
                      {request.expectedReturnDate && <p>Return by {formatRequestDate(request.expectedReturnDate)}</p>}
                    </div>
                    <button
                      type="button"
                      className="view-details-btn"
                      onClick={() => setSelectedActiveRequest(request)}
                    >
                      View Details
                    </button>
                  </article>
                )) : (
                  <article className="active-borrowings-empty">
                    <h2>No active borrowings</h2>
                    <p>No equipment has been physically released to you. Your current request is still pending review.</p>
                    <div className="active-borrowings-actions">
                      <span className="active-borrowings-awaiting">Awaiting release</span>
                      <p>Approved requests stay in Pending until you collect the equipment.</p>
                      <div className="active-borrowings-action-row">
                        <button type="button" onClick={() => setActiveFilter('Pending')}>View Pending</button>
                        <button type="button" onClick={() => setActiveFilter('History')}>View History</button>
                      </div>
                    </div>
                  </article>
                )}
                <article className="active-borrowings-summary">
                  <strong>{new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date())} · Your requests</strong>
                  <p>Pending {submittedRequest ? 1 : 0} · Active {filteredRequests.length} · Return Pending 0</p>
                </article>
              </section>
            ) : (
              <>
                <p className="summary-text">
                  {filteredRequests.length + (activeFilter === 'Pending' && submittedRequest ? 1 : 0)}{' '}
                  {activeFilter.toLowerCase()} request
                  {filteredRequests.length + (activeFilter === 'Pending' && submittedRequest ? 1 : 0) === 1 ? '' : 's'}
                </p>

                {/* =========================================================
                    PENDING REQUEST SECTION
                ========================================================= */}
                <section className="request-list" aria-label={`${activeFilter} requests`}>
                  {activeFilter === 'Pending' && submittedRequest && (
                    <article className="request-card submitted-request-card">
                      <header className="card-header">
                        <div className="card-header-left">
                          {submittedRequest.id && <span className="request-id">{submittedRequest.id}</span>}
                          <h2 className="request-title">{submittedRequest.equipmentName}</h2>
                          <span className="status-badge pending">Pending Review</span>
                        </div>
                        {submittedRequest.equipmentImageUrl && (
                          <div className="card-thumb-wrapper">
                            <img src={submittedRequest.equipmentImageUrl} alt={submittedRequest.equipmentName} className="card-thumb" />
                          </div>
                        )}
                      </header>
                      <div className="card-details">
                        <div className="submitted-time-details">
                          <p className="detail-primary">{formatSubmittedRelative(submittedRequest.submittedAt)}</p>
                          <p className="detail-secondary">{formatSubmittedExact(submittedRequest.submittedAt)}</p>
                        </div>
                        <p className="detail-primary">Quantity {submittedRequest.quantity} · {submittedRequest.purpose}</p>
                        <p className="detail-secondary">
                          Intended {formatRequestDate(submittedRequest.borrowingDate)} – {formatRequestDate(submittedRequest.expectedReturnDate)}
                        </p>
                      </div>
                      <button type="button" className="view-details-btn" onClick={() => setSelectedPendingRequest(submittedRequest)}>
                        View Details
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
                      </header>
                      <button type="button" className="view-details-btn" onClick={() => console.log('Viewing details for:', request.id)}>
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
              </>
            )}
          </>
        )}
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
