import { useState } from 'react';

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
);

const NotificationCheckIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="currentColor" />
    <path d="m6.5 12.2 3.6 3.5 7.5-7.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Navigation SVG Icons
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

function formatNotificationTimestamp(value) {
  if (!value) return 'Timestamp: Not provided';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return `Timestamp: ${value}`;
  return `Timestamp: ${new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)}`;
}

function getRequestNotification(request) {
  const requestId = request.id || 'Not provided';
  const equipmentName = request.equipmentName || request.title || 'Not provided';
  const status = request.status || 'Pending Review';
  const statusNotifications = {
    'Pending Review': {
      header: 'Request submitted · Unread',
      description: `${requestId} is pending review.`,
      timestamp: request.submittedAt,
      actionFilter: 'Pending',
    },
    Approved: {
      header: 'Request approved · Unread',
      description: `${requestId} is approved and awaiting release.`,
      timestamp: request.approvedAt || request.submittedAt,
      actionFilter: 'Active Borrowings',
    },
    'Awaiting Release': {
      header: 'Agreement accepted · Unread',
      description: `${requestId} is awaiting collection at the SSG Office.`,
      timestamp: request.agreementAcceptedAt || request.submittedAt,
      actionFilter: 'Active Borrowings',
    },
    'Active Borrowing': {
      header: 'Borrowing started · Unread',
      description: `${requestId} has been handed over.`,
      timestamp: request.handedOverAt || request.submittedAt,
      actionFilter: 'Active Borrowings',
    },
    'Return Pending': {
      header: 'Return pending · Unread',
      description: `${requestId} must be returned to the SSG Office for inspection.`,
      timestamp: request.returnPendingAt || request.handedOverAt || request.submittedAt,
      actionFilter: 'Return Pending',
    },
    'Awaiting Physical Return': {
      header: 'Return requested · Unread',
      description: `${requestId} is awaiting physical return to the SSG Office.`,
      timestamp: request.returnSubmittedAt || request.returnPendingAt || request.submittedAt,
      actionFilter: 'Return Pending',
    },
    Completed: {
      header: 'Return completed · Unread',
      description: `${requestId} has completed the return workflow.`,
      timestamp: request.returnCompletedAt || request.submittedAt,
      actionFilter: 'History',
    },
    Returned: {
      header: 'Return confirmed · Unread',
      description: `${requestId} has been returned and confirmed.`,
      timestamp: request.returnedAt || request.submittedAt,
      actionFilter: 'History',
    },
  };
  const statusNotification = statusNotifications[status] || {
    header: `Request update · Unread`,
    description: `${requestId} status: ${status}.`,
    timestamp: request.updatedAt || request.submittedAt,
    actionFilter: 'Pending',
  };

  return {
    id: requestId,
    category: 'Requests',
    header: statusNotification.header,
    subHeader: `${requestId} · ${equipmentName} · Qty ${request.quantity ?? 'Not provided'}`,
    description: statusNotification.description,
    timestamp: formatNotificationTimestamp(statusNotification.timestamp),
    actionText: ['Return Pending', 'Awaiting Physical Return'].includes(status)
      ? 'View return request'
      : 'View request',
    actionLink: '#',
    actionFilter: statusNotification.actionFilter,
    isUnread: true,
  };
}

const requestReminder = {
  id: 'request-reminder',
  category: 'Reminders',
  header: 'Request reminder · Read',
  subHeader: '',
  description: 'Review your request status and the instructions shown in My Requests.',
  timestamp: 'Reminder',
  actionText: 'View My Requests',
  actionLink: '#',
  actionFilter: 'Pending',
  isUnread: false,
};

export default function Notifications({ onNavigate, submittedRequest }) {
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Requests', 'Reminders', 'Penalties'];
  const notificationData = [
    ...(submittedRequest ? [getRequestNotification(submittedRequest)] : []),
    requestReminder,
  ];

  const filteredNotifications = notificationData.filter((item) => {
    if (activeFilter === 'All') return true;
    return item.category === activeFilter;
  });

  return (
    <div className="mobile-container notifications-page">
      <header className="notifications-page-header">
        <button
          type="button"
          className="notifications-back-button"
          aria-label="Back to Home"
          onClick={() => onNavigate?.('home')}
        >
          <BackIcon />
        </button>
        <h1 className="notifications-page-title">Notifications</h1>
      </header>

      <main className="content-area">
        <div className="notification-filters" aria-label="Filter notifications">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`notification-filter${activeFilter === filter ? ' active' : ''}`}
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <p className="notifications-date">
          {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date())} · Today
        </p>

        <section className="notifications-list" aria-label="Notifications">
          {filteredNotifications.length > 0 ? filteredNotifications.map((notif) => (
            <article
              key={notif.id}
              className={`notification-card${notif.isUnread ? ' unread' : ''}`}
            >
              <NotificationCheckIcon />
              <div className="notification-copy">
                <p className="card-status-line">{notif.header}</p>
                {notif.subHeader && <p className="card-item-line">{notif.subHeader}</p>}
                <p className="card-desc-line">{notif.description}</p>
                <p className="card-time-line">{notif.timestamp}</p>
                <a
                  href={notif.actionLink}
                  className="card-action-link"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate?.('requests', '', { requestFilter: notif.actionFilter });
                  }}
                >
                  {notif.actionText}
                </a>
              </div>
            </article>
          )) : (
            <p className="notifications-empty-state">
              No {activeFilter.toLowerCase()} notifications.
            </p>
          )}
        </section>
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
                className="nav-item"
                onClick={() => onNavigate?.('requests')}
            >
                <RequestsIcon />
                <span>My Requests</span>
            </button>

            <button
                type="button"
                className="nav-item active"
                aria-current="page"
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