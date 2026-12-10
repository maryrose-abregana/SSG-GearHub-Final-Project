import { useState, useEffect, useRef } from 'react';
import { apiRequest, getApiErrorMessage } from '../../api';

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

// Maps backend status values to the existing filter tabs
function statusToTab(status) {
  switch (status) {
    case 'Pending':   return 'Pending';
    case 'Approved':  return 'Pending';          // Approved but not yet collected
    case 'Borrowed':  return 'Active Borrowings';
    case 'Return Requested': return 'Return Pending';
    case 'Returned':  return 'History';
    case 'Rejected':  return 'History';
    default:          return 'History';
  }
}

// Maps backend status to the CSS modifier used on status-badge
function statusBadgeClass(status) {
  switch (status) {
    case 'Pending':
    case 'Approved':          return 'pending';
    case 'Borrowed':          return 'active';
    case 'Return Requested':  return 'return-pending';
    case 'Returned':          return 'returned';
    case 'Rejected':          return 'rejected';
    default:                  return 'pending';
  }
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  }).format(date);
}

function formatDateOnly(value) {
  if (!value) return '';
  // DateOnly arrives as "YYYY-MM-DD"
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
  }).format(date);
}

const filters = ['Pending', 'Active Borrowings', 'Return Pending', 'History'];

export default function MyRequest({ onNavigate, token, notice }) {
  const [requests, setRequests] = useState([]);
  const [loadState, setLoadState] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [activeFilter, setActiveFilter] = useState('Pending');
  const [expandedRequestId, setExpandedRequestId] = useState('');
  const fetchRequestsRef = useRef(null);
  const [returningRequestId, setReturningRequestId] = useState('');
  const [returnActionError, setReturnActionError] = useState('');
  const [returnActionNotice, setReturnActionNotice] = useState('');

  useEffect(() => {
    if (!token) {
      setLoadState('error');
      setErrorMessage('You are not signed in. Please log in to view your requests.');
      return;
    }

    let cancelled = false;

    async function fetchRequests() {
      setLoadState('loading');
      setErrorMessage('');
      try {
        const data = await apiRequest('/borrowing-requests/my', { token });
        if (!cancelled) {
          setRequests(Array.isArray(data) ? data : []);
          setLoadState('success');
          return true;
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(getApiErrorMessage(err));
          setLoadState('error');
        }
        return false;
      }
      return false;
    }

    fetchRequestsRef.current = fetchRequests;
    fetchRequests();
    return () => {
      cancelled = true;
      fetchRequestsRef.current = null;
    };
  }, [token]);

  const filteredRequests = requests.filter(
    (request) => statusToTab(request.status) === activeFilter
  );

  const requestReturn = async (request) => {
    if (!token || !request || request.status !== 'Borrowed' || returningRequestId) return;

    setReturningRequestId(request.requestId);
    setReturnActionError('');
    setReturnActionNotice('');
    try {
      const updatedRequest = await apiRequest(
        `/borrowing-requests/${encodeURIComponent(request.requestId)}/return-request`,
        { method: 'PATCH', token },
      );

      if (updatedRequest?.requestId !== request.requestId || updatedRequest.status !== 'Return Requested') {
        throw new Error('The server did not confirm the return request. Your request list will be refreshed.');
      }

      setRequests((current) => current.map((item) => (
        item.requestId === updatedRequest.requestId ? updatedRequest : item
      )));
      setActiveFilter('Return Pending');
      setReturnActionNotice(`Return requested for ${request.requestId}.`);
      await fetchRequestsRef.current?.();
    } catch (requestError) {
      setReturnActionError(getApiErrorMessage(requestError));
      if (requestError?.status !== 401 && requestError?.status !== 403) {
        await fetchRequestsRef.current?.();
      }
    } finally {
      setReturningRequestId('');
    }
  };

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
          className="back-button student-page-back-button"
          aria-label="Go back"
          onClick={() => onNavigate?.('home')}
        >
          <BackIcon />
        </button>
        <h1 className="header-title">My Requests</h1>
      </header>

      <main className="content-area">
        {notice && <p className="info-note" role="status">{notice}</p>}
        {returnActionNotice && <p className="info-note" role="status">{returnActionNotice}</p>}
        {returnActionError && <p className="empty-state" role="alert">{returnActionError}</p>}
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
          {filteredRequests.length} {activeFilter.toLowerCase()} request
          {filteredRequests.length === 1 ? '' : 's'}
        </p>

        <section className="request-list" aria-label={`${activeFilter} requests`}>
          {loadState === 'loading' && (
            <p className="empty-state">Loading requests…</p>
          )}

          {loadState === 'error' && (
            <div className="empty-state">
              <p>{errorMessage}</p>
              {token && (
                <button
                  type="button"
                  className="view-details-btn"
                  onClick={() => fetchRequestsRef.current?.()}
                  style={{ marginTop: '12px' }}
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {loadState === 'success' && filteredRequests.length === 0 && (
            <p className="empty-state">No {activeFilter.toLowerCase()} requests.</p>
          )}

          {loadState === 'success' && filteredRequests.map((request) => {
            const isExpanded = expandedRequestId === request.requestId;
            return (
            <article key={request.requestId} className="request-card">
              <header className="card-header">
                <div className="card-header-left">
                  <h2 className="request-title">{request.equipmentId}</h2>
                  <span className={`status-badge ${statusBadgeClass(request.status)}`}>
                    {request.status}
                  </span>
                </div>
              </header>

              <div className="card-details">
                <p className="detail-primary">
                  Quantity {request.quantity} · {request.purpose}
                </p>
                <p className="detail-secondary">Submitted {formatDate(request.submittedAt)}</p>
                <p className="detail-secondary">
                  Intended {formatDateOnly(request.intendedBorrowingDate)}
                  {request.expectedReturnDate
                    ? ` – ${formatDateOnly(request.expectedReturnDate)}`
                    : ''}
                </p>
                {request.rejectionReason && (
                  <p className="detail-secondary">
                    Reason: {request.rejectionReason}
                  </p>
                )}
              </div>

              <button
                type="button"
                className="view-details-btn"
                aria-expanded={isExpanded}
                onClick={() => setExpandedRequestId((current) => current === request.requestId ? '' : request.requestId)}
              >
                {isExpanded ? 'Hide Details' : 'View Details'}
              </button>
              {isExpanded && (
                <div className="card-details" aria-label={`Details for request ${request.requestId}`}>
                  <p className="detail-secondary"><strong>Request ID:</strong> {request.requestId || 'Unavailable'}</p>
                  <p className="detail-secondary"><strong>Equipment ID:</strong> {request.equipmentId || 'Unavailable'}</p>
                  <p className="detail-secondary"><strong>Status:</strong> {request.status || 'Unavailable'}</p>
                  <p className="detail-secondary"><strong>Purpose:</strong> {request.purpose || 'Not provided'}</p>
                  <p className="detail-secondary"><strong>Submitted:</strong> {formatDate(request.submittedAt) || 'Unavailable'}</p>
                  <p className="detail-secondary"><strong>Intended borrowing:</strong> {formatDateOnly(request.intendedBorrowingDate) || 'Unavailable'}</p>
                  <p className="detail-secondary"><strong>Expected return:</strong> {formatDateOnly(request.expectedReturnDate) || 'Unavailable'}</p>
                  {request.releasedAt && <p className="detail-secondary"><strong>Released:</strong> {formatDate(request.releasedAt)}</p>}
                  {request.returnRequestedAt && <p className="detail-secondary"><strong>Return requested:</strong> {formatDate(request.returnRequestedAt)}</p>}
                  {request.actualReturnDate && <p className="detail-secondary"><strong>Actual return date:</strong> {formatDateOnly(request.actualReturnDate)}</p>}
                  {request.returnedAt && <p className="detail-secondary"><strong>Return recorded:</strong> {formatDate(request.returnedAt)}</p>}
                  {request.returnCondition && <p className="detail-secondary"><strong>Return condition:</strong> {request.returnCondition}</p>}
                  {request.inspectionNotes && <p className="detail-secondary"><strong>Inspection notes:</strong> {request.inspectionNotes}</p>}
                  {request.rejectionReason && <p className="detail-secondary"><strong>Rejection reason:</strong> {request.rejectionReason}</p>}
                </div>
              )}
              {request.status === 'Borrowed' && (
                <button
                  type="button"
                  className="view-details-btn"
                  disabled={Boolean(returningRequestId)}
                  onClick={() => requestReturn(request)}
                >
                  {returningRequestId === request.requestId ? 'Submitting return request...' : 'Request Return'}
                </button>
              )}
            </article>
          );
          })}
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
