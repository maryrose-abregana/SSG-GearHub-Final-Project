import { useState, useEffect, useCallback, useRef } from 'react';
import { apiRequest, getApiErrorMessage } from '../../api';

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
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

// Maps backend notificationType to the existing filter tab labels
function notificationTypeToCategory(notificationType) {
  switch (notificationType) {
    case 'BorrowingRequest': return 'Requests';
    case 'Penalty':          return 'Penalties';
    case 'Reminder':         return 'Reminders';
    default:                 return 'Requests';
  }
}

function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  }).format(date);
}

function todayLabel() {
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date());
}

export default function Notifications({ onNavigate, token }) {
  const [notifications, setNotifications] = useState([]);
  const [loadState, setLoadState] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [markingNotificationIds, setMarkingNotificationIds] = useState(() => new Set());
  const [notificationActionErrors, setNotificationActionErrors] = useState({});
  const fetchingRef = useRef(false);
  const markingIdsRef = useRef(new Set());

  const filters = ['All', 'Requests', 'Reminders', 'Penalties'];

  const fetchNotifications = useCallback(async () => {
    if (!token) {
      setLoadState('error');
      setErrorMessage('You are not signed in. Please log in to view your notifications.');
      return;
    }

    if (fetchingRef.current) return;

    fetchingRef.current = true;
    setLoadState('loading');
    setErrorMessage('');
    try {
      const data = await apiRequest('/notifications/my', { token });
      setNotifications(Array.isArray(data) ? data : []);
      setLoadState('success');
    } catch (err) {
      setErrorMessage(getApiErrorMessage(err));
      setLoadState('error');
    } finally {
      fetchingRef.current = false;
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markNotificationAsRead = async (notification) => {
    const notificationId = String(notification.notificationId);
    if (!token || notification.isRead || markingIdsRef.current.has(notificationId)) return;

    markingIdsRef.current.add(notificationId);
    setMarkingNotificationIds(new Set(markingIdsRef.current));
    setNotificationActionErrors((current) => ({ ...current, [notificationId]: '' }));

    try {
      const updatedNotification = await apiRequest(
        `/notifications/${encodeURIComponent(notificationId)}/read`,
        { method: 'PATCH', token },
      );

      if (String(updatedNotification?.notificationId) !== notificationId || updatedNotification?.isRead !== true) {
        throw new Error('The server did not confirm that this notification was marked as read.');
      }

      setNotifications((current) => current.map((item) => (
        String(item.notificationId) === notificationId ? updatedNotification : item
      )));
    } catch (err) {
      const message = err?.status === 401
        ? 'Your session has expired. Please sign in again.'
        : err?.status === 403
          ? 'You do not have permission to update this notification.'
          : err?.status === 404
            ? 'This notification is no longer available. Refreshing your notifications.'
            : getApiErrorMessage(err);

      setNotificationActionErrors((current) => ({ ...current, [notificationId]: message }));
      if (err?.status === 404) {
        await fetchNotifications();
      }
    } finally {
      markingIdsRef.current.delete(notificationId);
      setMarkingNotificationIds(new Set(markingIdsRef.current));
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    if (activeFilter === 'All') return true;
    return notificationTypeToCategory(notif.notificationType) === activeFilter;
  });

  return (
    <div className="mobile-container notifications-page">
      <header className="status-bar">
        <span className="status-time">8:00</span>
        <div className="status-icons" aria-hidden="true">
          <SignalIcon />
          <WifiIcon />
          <BatteryIcon />
        </div>
      </header>

      <header className="notifications-page-header">
        <button
          type="button"
          className="notifications-back-button student-page-back-button"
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

        <p className="notifications-date">{todayLabel()} · Today</p>

        <section className="notifications-list" aria-label="Notifications">
          {loadState === 'loading' && (
            <p className="notifications-empty-state">Loading notifications…</p>
          )}

          {loadState === 'error' && (
            <div className="notifications-empty-state">
              <p>{errorMessage}</p>
              {token && (
                <button
                  type="button"
                  className="card-action-link"
                  onClick={fetchNotifications}
                  disabled={loadState === 'loading'}
                  style={{ marginTop: '12px', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {loadState === 'success' && filteredNotifications.length === 0 && (
            <p className="notifications-empty-state">
              No {activeFilter.toLowerCase()} notifications.
            </p>
          )}

          {loadState === 'success' && filteredNotifications.map((notif) => (
            <article
              key={String(notif.notificationId)}
              className={`notification-card${!notif.isRead ? ' unread' : ''}`}
            >
              <NotificationCheckIcon />
              <div className="notification-copy">
                <p className="card-status-line">
                  {notif.title} · {notif.isRead ? 'Read' : 'Unread'}
                </p>
                <p className="card-desc-line">{notif.message}</p>
                <p className="card-time-line">{formatDateTime(notif.createdAt)}</p>
                {!notif.isRead && (
                  <button
                    type="button"
                    className="card-action-link"
                    onClick={() => markNotificationAsRead(notif)}
                    disabled={markingNotificationIds.has(String(notif.notificationId))}
                    aria-label={`Mark notification as read: ${notif.title}`}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                  >
                    {markingNotificationIds.has(String(notif.notificationId)) ? 'Marking as read...' : 'Mark as read'}
                  </button>
                )}
                {notificationActionErrors[String(notif.notificationId)] && (
                  <p className="notifications-empty-state" role="alert">
                    {notificationActionErrors[String(notif.notificationId)]}
                  </p>
                )}
              </div>
            </article>
          ))}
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
