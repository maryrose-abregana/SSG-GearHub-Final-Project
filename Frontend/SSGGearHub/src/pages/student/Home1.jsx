import { useEffect, useRef, useState } from 'react';
import { apiRequest, getApiErrorMessage } from '../../api';
import StudentStatusBar from './StudentStatusBar';
import StudentBottomNav from './StudentBottomNav';

const SAMPLE_DASHBOARD_DATA = {
    summary: {
        pendingReview: 1,
        activeBorrowing: 0,
        returnPending: 0
    },
    recentRequests: [
        {
            requestId: 'REQ-2026-010',
            equipmentName: 'Projector #01',
            quantity: 1,
            submittedAt: '14 Sep 2026 · 9:20 AM',
            intendedDates: '16–18 Sep 2026',
            purpose: 'Class Presentation',
            status: 'Pending review'
        }
    ],
    notifications: [
        {
            notificationId: 'preview-notification',
            title: 'New request submitted',
            message: 'REQ-2026-010 is waiting for admin review.',
            createdAt: '14 Sep 2026 · 9:20 AM',
            status: 'Pending',
            type: 'Request update'
        }
    ]
};

const ICONS = {
    search: (
        <>
            <circle cx="10.8" cy="10.8" r="6.3" />
            <path d="m15.4 15.4 4.1 4.1" />
        </>
    ),
    document: (
        <>
            <path d="M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" />
            <path d="M14 3.75v4h4M8.5 12h6M8.5 15h6" />
        </>
    ),
    calendar: (
        <>
            <rect x="4" y="5.5" width="16" height="15" rx="2" />
            <path d="M8 3.5v4M16 3.5v4M4 9.5h16M8 13h2M13 13h3M8 16.5h2" />
        </>
    ),
    return: (
        <>
            <path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" />
            <path d="M17 8 20 11l-3 3M7 16l-3-3 3-3" />
        </>
    ),
    home: <path d="m3.5 10 8.5-7 8.5 7v9.5a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1Z" />,
    requests: (
        <>
            <path d="M7 3.5h7l4 4v13H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" />
            <path d="M14 3.5v4h4M8.5 12h6M8.5 15.5h6" />
        </>
    ),
    notifications: (
        <>
            <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
        </>
    ),
    profile: (
        <>
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20a7 7 0 0 1 14 0" />
        </>
    )
};

function Icon({ name, className = '' }) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {ICONS[name]}
        </svg>
    );
}

function formatDateTime(value) {
    if (!value) return '';
    if (typeof value === 'string' && value.includes('·')) return value;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(date);
}

function formatCalendarDate(value) {
    if (!value) return '';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

function formatRequestDate(request) {
    return formatDateTime(request.submittedAtLabel || request.submittedAt);
}

function formatIntendedDates(request) {
    if (request.intendedDates) return request.intendedDates;

    return [
        formatCalendarDate(request.intendedBorrowingDate),
        formatCalendarDate(request.expectedReturnDate)
    ].filter(Boolean).join(' – ');
}

const Home1 = ({ user, onLogout, onNavigate, onSearchSubmit, token }) => {
    const [expandedRequest, setExpandedRequest] = useState('');
    const [showAllRequests, setShowAllRequests] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const headerRef = useRef(null);
    const requestsRef = useRef(null);
    const notificationsRef = useRef(null);
    const fetchRequestsRef = useRef(null);
    const fetchNotificationsRef = useRef(null);

    // API-driven state
    const [requests, setRequests] = useState([]);
    const [loadState, setLoadState] = useState('loading'); // 'loading' | 'success' | 'error'
    const [errorMessage, setErrorMessage] = useState('');
    const [notifications, setNotifications] = useState([]);
    const [notificationLoadState, setNotificationLoadState] = useState('loading');
    const [notificationErrorMessage, setNotificationErrorMessage] = useState('');

    useEffect(() => {
        if (!token) {
            setLoadState('error');
            setErrorMessage('You are not signed in. Please log in to view your dashboard.');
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
                }
            } catch (err) {
                if (!cancelled) {
                    setErrorMessage(getApiErrorMessage(err));
                    setLoadState('error');
                }
            }
        }

        fetchRequestsRef.current = fetchRequests;
        fetchRequests();
        return () => {
            cancelled = true;
            fetchRequestsRef.current = null;
        };
    }, [token]);

    useEffect(() => {
        let cancelled = false;

        async function fetchNotifications() {
            if (!token) {
                setNotificationLoadState('error');
                setNotificationErrorMessage('You are not signed in. Please log in to view your notifications.');
                return;
            }

            setNotificationLoadState('loading');
            setNotificationErrorMessage('');
            try {
                const data = await apiRequest('/notifications/my', { token });
                if (!cancelled) {
                    setNotifications(Array.isArray(data) ? data : []);
                    setNotificationLoadState('success');
                }
            } catch (err) {
                if (!cancelled) {
                    setNotificationErrorMessage(getApiErrorMessage(err));
                    setNotificationLoadState('error');
                }
            }
        }

        fetchNotificationsRef.current = fetchNotifications;
        fetchNotifications();
        return () => {
            cancelled = true;
            fetchNotificationsRef.current = null;
        };
    }, [token]);

    // Counts derived from live API data
    const pendingCount = requests.filter(
        (r) => r.status === 'Pending' || r.status === 'Approved'
    ).length;
    const borrowingCount = requests.filter((r) => r.status === 'Borrowed').length;
    const returnCount = requests.filter((r) => r.status === 'Return Requested').length;

    // Most recent request for summary card detail line
    const latestPending = requests.find(
        (r) => r.status === 'Pending' || r.status === 'Approved'
    );
    const latestPendingEquipment = latestPending
        ? latestPending.equipmentName
            ?? latestPending.equipment?.name
            ?? latestPending.equipmentId
            ?? 'Equipment'
        : '';

    // Recent requests for the dashboard section (most recent 1 or all)
    const visibleRequests = showAllRequests ? requests : requests.slice(0, 1);
    const recentNotifications = notifications
        .slice()
        .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
        .slice(0, 3);
    const fullName = user?.fullName?.trim() || 'Student';
    const studentInformation = user?.studentId
        ? `Student ID ${user.studentId}`
        : user?.email || 'Student account';
    const initials = fullName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
    const openRequestDetails = (requestId) => {
        setExpandedRequest((current) => current === requestId ? '' : requestId);
        requestsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const submitEquipmentSearch = (event) => {
        event.preventDefault();
        const query = searchQuery.trim();
        if (!query) return;
        onSearchSubmit?.(query);
    };

    const openNotification = (notificationId) => {
        setExpandedNotification((current) => current === notificationId ? '' : notificationId);
        notificationsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div className="dashboard">
            <StudentStatusBar />

            <main className="dashboard__content">
                <header className="dashboard__header" ref={headerRef}>
                    <div className="dashboard__greeting">
                        <div className="dashboard__greeting-copy">
                            <h1>Hello, {fullName}!</h1>
                            <p>{studentInformation}</p>
                        </div>
                        <button
                            type="button"
                            className="dashboard__avatar"
                            aria-label="Open profile"
                            title="View profile"
                            onClick={() => onNavigate?.('profile')}
                        >
                            {initials}
                        </button>
                    </div>
                    <form className="dashboard__search" role="search" onSubmit={submitEquipmentSearch}>
                        <button
                            type="submit"
                            className="dashboard__search-submit"
                            aria-label="Search equipment"
                        >
                            <Icon name="search" />
                        </button>
                        <input
                            type="search"
                            aria-label="Browse equipment"
                            placeholder="Browse equipment..."
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                        />
                    </form>
                </header>

                <section className="dashboard__summary" aria-label="Borrowing summary">
                    <article className="dashboard__summary-card">
                        <div className="dashboard__card-heading">
                            <span className="dashboard__icon-badge dashboard__icon-badge--red">
                                <Icon name="document" />
                            </span>
                            <h2>Pending review</h2>
                        </div>
                        <strong className="dashboard__summary-count">{pendingCount}</strong>
                        <p className="dashboard__summary-detail">
                            {latestPending
                                ? `${latestPendingEquipment}${pendingCount > 1 ? ` · +${pendingCount - 1} more` : ''}`
                                : 'No pending requests'}
                        </p>
                    </article>

                    <article className="dashboard__summary-card">
                        <div className="dashboard__card-heading">
                            <span className="dashboard__icon-badge dashboard__icon-badge--blue">
                                <Icon name="calendar" />
                            </span>
                            <h2>Active borrowing</h2>
                        </div>
                        <strong className="dashboard__summary-count">{borrowingCount}</strong>
                        <p className="dashboard__summary-detail">
                            {borrowingCount === 0
                                ? 'No active loans right now'
                                : 'Equipment currently borrowed'}
                        </p>
                    </article>

                    <article className="dashboard__summary-card dashboard__summary-card--return">
                        <div className="dashboard__card-heading">
                            <span className="dashboard__icon-badge dashboard__icon-badge--yellow">
                                <Icon name="return" />
                            </span>
                            <h2>Return pending</h2>
                        </div>
                        <strong className="dashboard__summary-count">{returnCount}</strong>
                        <p className="dashboard__summary-detail">
                            No return requests awaiting confirmation.
                        </p>
                    </article>
                </section>

                <section
                    className="dashboard__section"
                    id="recent-requests"
                    ref={requestsRef}
                >
                    <div className="dashboard__section-heading">
                        <h2>Recent requests</h2>
                        <button
                            type="button"
                            className="dashboard__text-action"
                            onClick={() => {
                                setShowAllRequests((shown) => !shown);
                                onNavigate?.('requests');
                            }}
                        >
                            {showAllRequests ? 'Show latest' : 'View all'}
                        </button>
                    </div>

                    {loadState === 'loading' && (
                        <p className="dashboard__empty-state">Loading requests…</p>
                    )}

                    {loadState === 'error' && (
                        <div className="dashboard__empty-state">
                            <p>{errorMessage}</p>
                            {token && (
                                <button
                                    type="button"
                                    className="dashboard__text-action"
                                    onClick={() => fetchRequestsRef.current?.()}
                                    style={{ marginTop: '8px' }}
                                >
                                    Retry
                                </button>
                            )}
                        </div>
                    )}

                    {loadState === 'success' && visibleRequests.length === 0 && (
                        <p className="dashboard__empty-state">No recent requests.</p>
                    )}

                    {loadState === 'success' && visibleRequests.length > 0 && visibleRequests.map((request) => {
                        const requestId = request.requestId ?? request.id;
                        const quantity = request.quantity ?? 0;
                        const equipmentName = request.equipmentName
                            ?? request.equipment?.name
                            ?? request.equipmentId
                            ?? 'Equipment';
                        const equipmentId = request.equipmentId || request.equipment?.equipmentId;
                        const submittedAt = formatRequestDate(request);
                        const intendedDates = formatIntendedDates(request);
                        const isExpanded = expandedRequest === requestId;

                        return (
                            <article className="dashboard__request-card" key={requestId}>
                                <div className="dashboard__request-heading">
                                    <div className="dashboard__request-equipment">
                                        <h3>{equipmentName}</h3>
                                        {equipmentId && equipmentName !== equipmentId && (
                                            <p className="dashboard__request-equipment-id">Equipment ID: {equipmentId}</p>
                                        )}
                                    </div>
                                    <span className="dashboard__badge dashboard__badge--pending">
                                        {request.status || 'Pending'}
                                    </span>
                                </div>
                                <div className="dashboard__request-facts">
                                    <p><span>Quantity</span>{quantity} item{quantity === 1 ? '' : 's'}</p>
                                    <p><span>Submitted</span>{submittedAt || 'Date unavailable'}</p>
                                    <p><span>Intended dates</span>{intendedDates || 'Dates unavailable'}</p>
                                </div>
                                {request.purpose && (
                                    <p className="dashboard__request-purpose"><span>Purpose</span>{request.purpose}</p>
                                )}
                                {isExpanded && (
                                    <div className="dashboard__expanded-detail">
                                        <p><span>Request ID</span>{requestId}</p>
                                        {request.rejectionReason && <p><span>Rejection reason</span>{request.rejectionReason}</p>}
                                    </div>
                                )}
                                <button
                                    type="button"
                                    className="dashboard__text-action dashboard__details-action"
                                    aria-expanded={isExpanded}
                                    onClick={() => openRequestDetails(requestId)}
                                >
                                    {isExpanded ? 'Hide Details' : 'View Details'}
                                </button>
                            </article>
                        );
                    })}
                </section>

                <section
                    className="dashboard__section dashboard__section--notifications"
                    id="recent-notifications"
                    ref={notificationsRef}
                >
                    <div className="dashboard__section-heading">
                        <h2>Recent notifications</h2>
                        <button
                            type="button"
                            className="dashboard__text-action"
                            onClick={() => onNavigate?.('notifications')}
                        >
                            View all
                        </button>
                    </div>

                    {notificationLoadState === 'loading' && (
                        <p className="dashboard__empty-state" role="status">Loading notifications…</p>
                    )}

                    {notificationLoadState === 'error' && (
                        <div className="dashboard__empty-state" role="alert">
                            <p>{notificationErrorMessage}</p>
                            {token && (
                                <button
                                    type="button"
                                    className="dashboard__text-action"
                                    onClick={() => fetchNotificationsRef.current?.()}
                                >
                                    Retry
                                </button>
                            )}
                        </div>
                    )}

                    {notificationLoadState === 'success' && recentNotifications.length === 0 && (
                        <p className="dashboard__empty-state">No recent notifications.</p>
                    )}

                    {notificationLoadState === 'success' && recentNotifications.map((notification) => (
                        <article className="dashboard__notification-card" key={String(notification.notificationId)}>
                            <div className="dashboard__notification-main">
                                <div className="dashboard__notification-copy">
                                    <h3>{notification.title}</h3>
                                    <p>{notification.message}</p>
                                </div>
                                <span className="dashboard__badge">
                                    {notification.isRead ? 'Read' : 'Unread'}
                                </span>
                            </div>
                            <div className="dashboard__notification-footer">
                                <time dateTime={notification.createdAt}>
                                    {formatDateTime(notification.createdAt)}
                                </time>
                            </div>
                        </article>
                    ))}
                </section>
            </main>

            <StudentBottomNav currentPage="home" onNavigate={onNavigate} className="dashboard__bottom-nav" />
        </div>
    );
};

export default Home1;
