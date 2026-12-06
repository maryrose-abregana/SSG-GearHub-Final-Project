import { useRef, useState } from 'react';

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
    ),
    signal: <path d="M4 19v-3m5 3v-6m5 6V9m5 10V5" />,
};

const NAV_ITEMS = [
    { label: 'Home', icon: 'home', target: 'top' },
    { label: 'Browse', icon: 'search', target: 'search' },
    { label: 'My Requests', icon: 'requests', target: 'requests' },
    { label: 'Notifications', icon: 'notifications', target: 'notifications' },
    { label: 'Profile', icon: 'profile', target: 'profile' }
];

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

function getRequestNotificationUpdate(request) {
    const status = request.status || 'Pending Review';
    const updates = {
        'Pending Review': {
            title: 'New request submitted',
            message: `${request.requestId} is pending review.`,
            createdAt: request.submittedAt,
        },
        Approved: {
            title: 'Request approved',
            message: `${request.requestId} was approved and is awaiting release.`,
            createdAt: request.approvedAt || request.submittedAt,
        },
        'Awaiting Release': {
            title: 'Agreement accepted',
            message: `${request.requestId} is awaiting collection at the SSG Office.`,
            createdAt: request.agreementAcceptedAt || request.submittedAt,
        },
        'Active Borrowing': {
            title: 'Borrowing started',
            message: `${request.requestId} has been handed over.`,
            createdAt: request.handedOverAt || request.submittedAt,
        },
        'Return Pending': {
            title: 'Return pending',
            message: `${request.requestId} must be returned to the SSG Office for inspection.`,
            createdAt: request.returnPendingAt || request.handedOverAt || request.submittedAt,
        },
        'Awaiting Physical Return': {
            title: 'Return requested',
            message: `${request.requestId} is awaiting physical return to the SSG Office.`,
            createdAt: request.returnSubmittedAt || request.returnPendingAt || request.submittedAt,
        },
        Completed: {
            title: 'Return completed',
            message: `${request.requestId} has completed the return workflow.`,
            createdAt: request.returnCompletedAt || request.submittedAt,
        },
        Returned: {
            title: 'Return confirmed',
            message: `${request.requestId} has been returned and confirmed.`,
            createdAt: request.returnedAt || request.submittedAt,
        },
    };

    return updates[status] || {
        title: 'Request update',
        message: `${request.requestId} status: ${status}.`,
        createdAt: request.updatedAt || request.submittedAt,
    };
}

function getRequestFilterForStatus(status) {
    if (status === 'Return Pending' || status === 'Awaiting Physical Return') return 'Return Pending';
    if (status === 'Completed' || status === 'Returned') return 'History';
    if (status === 'Approved' || status === 'Awaiting Release' || status === 'Active Borrowing') {
        return 'Active Borrowings';
    }
    return 'Pending';
}

const Home1 = ({
    user,
    onLogout,
    onNavigate,
    onNavigateToRequests,
    dashboardData,
    submittedRequest
}) => {
    const [activeTab, setActiveTab] = useState('Home');
    const [expandedRequest, setExpandedRequest] = useState('');
    const [expandedNotification, setExpandedNotification] = useState('');
    const [showAllNotifications, setShowAllNotifications] = useState(false);
    const headerRef = useRef(null);
    const requestsRef = useRef(null);
    const notificationsRef = useRef(null);

    const data = dashboardData ?? {
        summary: { pendingReview: 0, activeBorrowing: 0, returnPending: 0 },
        recentRequests: [],
        notifications: []
    };
    const currentRequest = submittedRequest
        ? {
            ...submittedRequest,
            requestId: submittedRequest.id,
            intendedBorrowingDate: submittedRequest.borrowingDate,
            submittedDateLabel: formatDateTime(submittedRequest.submittedAt),
        }
        : null;
    const requests = currentRequest
        ? [
            currentRequest,
            ...(data.recentRequests ?? []).filter(
                (request) => (request.requestId ?? request.id) !== currentRequest.requestId
            )
        ]
        : data.recentRequests ?? [];
    const currentNotification = currentRequest
        ? {
            notificationId: currentRequest.requestId,
            ...getRequestNotificationUpdate(currentRequest),
            status: currentRequest.status || 'Pending Review',
            type: 'Request update'
        }
        : null;
    const notifications = currentNotification
        ? [
            currentNotification,
            ...(data.notifications ?? []).filter(
                (notification) =>
                    (notification.notificationId ?? notification.id) !== currentNotification.notificationId
            )
        ]
        : data.notifications ?? [];
    const latestRequest = requests[0];
    const visibleRequests = requests.slice(0, 1);
    const visibleNotifications = showAllNotifications
        ? notifications
        : notifications.slice(0, 1);
    const requestCounts = {
        pending: requests.filter((request) => request.status === 'Pending Review').length,
        borrowing: requests.filter((request) =>
            ['Approved', 'Awaiting Release', 'Active Borrowing'].includes(request.status)
        ).length,
        returnPending: requests.filter((request) =>
            ['Return Pending', 'Awaiting Physical Return'].includes(request.status)
        ).length,
    };
    const pendingCount = submittedRequest
        ? requestCounts.pending
        : Math.max(data.summary?.pendingReview ?? 0, requestCounts.pending);
    const borrowingCount = submittedRequest
        ? requestCounts.borrowing
        : Math.max(data.summary?.activeBorrowing ?? 0, requestCounts.borrowing);
    const returnCount = submittedRequest
        ? requestCounts.returnPending
        : Math.max(data.summary?.returnPending ?? 0, requestCounts.returnPending);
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

    const navigateToRequests = (filter = 'Pending') => {
        if (onNavigateToRequests) {
            onNavigateToRequests(filter);
        } else {
            onNavigate?.('requests');
        }
    };

    const focusTarget = (item) => {
        // Navigate to Browse Equipment
        if (item.target === 'search') {
            onNavigate?.('browse');
            return;
        }

        // Navigate to the actual My Requests page
        if (item.target === 'requests') {
            navigateToRequests('Pending');
            return;
        }

        // Navigate to Notifications page when available
        if (item.target === 'notifications') {
            setActiveTab(item.label);

            notificationsRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            return;
        }

        // Navigate to the Profile page
        if (item.target === 'profile') {
            onNavigate?.('profile');
            return;
        }

        // Return to the top of Home1
        setActiveTab(item.label);
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };


    const openRequestDetails = (requestId) => {
        setExpandedRequest((current) => current === requestId ? '' : requestId);
        requestsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const openNotification = (notificationId) => {
        setExpandedNotification((current) => current === notificationId ? '' : notificationId);
        notificationsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div className="dashboard">
            <header className="dashboard__header" ref={headerRef}>
                <div className="dashboard__greeting">
                    <div className="dashboard__greeting-copy">
                        <h1>Hello, {fullName}!</h1>
                        <p>{studentInformation}</p>
                    </div>
                    <button
                        type="button"
                        className="dashboard__avatar"
                        aria-label="Log out"
                        title="Log out"
                        onClick={() => onLogout?.()}
                    >
                        {initials}
                    </button>
                </div>
                <label
                    className="dashboard__search"
                    onClick={() => onNavigate?.('browse')}
                >
                    <Icon name="search" />
                    <input
                        type="search"
                        aria-label="Browse equipment"
                        placeholder="Browse equipment..."
                        readOnly
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                onNavigate?.('browse');
                            }
                        }}
                    />
                </label>
            </header>

            <main className="dashboard__content">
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
                            {pendingCount > 0 && latestRequest
                                ? `${latestRequest.requestId} · ${latestRequest.equipmentName}`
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
                            {returnCount > 0
                                ? `${returnCount} request${returnCount === 1 ? '' : 's'} awaiting admin receipt and inspection`
                                : 'No return requests awaiting confirmation.'}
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
                            onClick={() => navigateToRequests(
                                getRequestFilterForStatus(submittedRequest?.status)
                            )}
                        >
                            View all
                        </button>
                    </div>

                    {visibleRequests.length > 0 ? visibleRequests.map((request) => {
                        const requestId = request.requestId ?? request.id;
                        const quantity = request.quantity ?? 0;
                        const equipmentName = request.equipmentName
                            ?? request.equipment?.name
                            ?? request.equipmentId
                            ?? 'Equipment';
                        const isExpanded = expandedRequest === requestId;

                        return (
                            <article className="dashboard__request-card" key={requestId}>
                                <div className="dashboard__request-info">
                                    <h3>{requestId}</h3>
                                    <p>{equipmentName} · qty {quantity}</p>
                                    <p>{formatRequestDate(request)}</p>
                                    <p>
                                        {formatIntendedDates(request)}
                                        {request.purpose && ` · ${request.purpose}`}
                                    </p>
                                    <span className={`dashboard__badge ${['Approved', 'Confirmed'].includes(request.status) ? 'dashboard__badge--approved' : 'dashboard__badge--pending'}`}>
                                        {request.status || 'Pending Review'}
                                    </span>
                                </div>
                                <div className="dashboard__request-meta">
                                    <span className="dashboard__badge dashboard__badge--date">
                                        {request.submittedDateLabel
                                            || formatRequestDate(request)}
                                    </span>
                                    <span className="dashboard__badge dashboard__badge--neutral">
                                        {quantity} item{quantity === 1 ? '' : 's'}
                                    </span>
                                </div>
                                {isExpanded && (
                                    <p className="dashboard__expanded-detail">
                                        Purpose: {request.purpose || 'Not specified'}
                                    </p>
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
                    }) : (
                        <p className="dashboard__empty-state">No recent requests.</p>
                    )}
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
                            onClick={() => {
                                setShowAllNotifications((shown) => !shown);
                                focusTarget(NAV_ITEMS[3]);
                            }}
                        >
                            {showAllNotifications ? 'Show latest' : 'View all'}
                        </button>
                    </div>

                    {visibleNotifications.length > 0 ? visibleNotifications.map((notification) => {
                        const notificationId = notification.notificationId ?? notification.id;
                        const isExpanded = expandedNotification === notificationId;

                        return (
                            <article className="dashboard__notification-card" key={notificationId}>
                                <div className="dashboard__notification-main">
                                    <div className="dashboard__notification-copy">
                                        <h3>{notification.title}</h3>
                                        <p>{notification.message}</p>
                                    </div>
                                    <span className={`dashboard__badge ${['Approved', 'Confirmed'].includes(notification.status)
                                        ? 'dashboard__badge--approved'
                                        : 'dashboard__badge--pending'}`}>
                                        {notification.status || (notification.isRead ? 'Read' : 'Pending')}
                                    </span>
                                </div>
                                {isExpanded && (
                                    <p className="dashboard__expanded-detail">
                                        {notification.type || 'Notification'} · {formatDateTime(notification.createdAt)}
                                    </p>
                                )}
                                <div className="dashboard__notification-footer">
                                    <span>{formatDateTime(notification.createdAt)}</span>
                                    <button
                                        type="button"
                                        className="dashboard__open-button"
                                        aria-expanded={isExpanded}
                                        onClick={() => openNotification(notificationId)}
                                    >
                                        {isExpanded ? 'Close' : 'Open'}
                                    </button>
                                </div>
                            </article>
                        );
                    }) : (
                        <p className="dashboard__empty-state">No recent notifications.</p>
                    )}
                </section>
            </main>

            <nav className="dashboard__bottom-nav" aria-label="Dashboard navigation">
                {NAV_ITEMS.map((item) => (
                    <button
                        type="button"
                        key={item.label}
                        className={`dashboard__nav-item${activeTab === item.label ? ' is-active' : ''}`}
                        aria-current={activeTab === item.label ? 'page' : undefined}
                        onClick={() => item.target === 'notifications'
                            ? onNavigate?.('notifications')
                            : focusTarget(item)}
                    >
                        <Icon name={item.icon} />
                        <span>{item.label}</span>
                    </button>
                ))}
            </nav>
        </div>
    );
};

export default Home1;
