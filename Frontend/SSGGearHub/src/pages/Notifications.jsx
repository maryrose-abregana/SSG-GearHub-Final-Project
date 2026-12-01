import { useState } from 'react';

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

const notificationData = [
  {
    id: 1,
    category: 'Requests',
    header: 'Return pending · Unread',
    subHeader: 'REQ-2026-010 · Projector #01 · Qty 1',
    description: 'Physical return is still required. Admin receipt, inspection and confirmation must follow.',
    timestamp: 'Timestamp: Not provided',
    actionText: 'View return request',
    actionLink: '#',
    isUnread: true,
  },
  {
    id: 2,
    category: 'Reminders',
    header: 'Track your other requests · Read',
    subHeader: '',
    description: 'Approved requests await collection in Pending, not Active.',
    timestamp: 'Timestamp: Not provided',
    actionText: 'View Pending requests',
    actionLink: '#',
    isUnread: false,
  },
];

export default function Notifications({ onNavigate }) {
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Requests', 'Reminders', 'Penalties'];

  const filteredNotifications = notificationData.filter((item) => {
    if (activeFilter === 'All') return true;
    return item.category === activeFilter;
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

        <p className="notifications-date">15 Sep 2026 · Today</p>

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
                    console.log('Action clicked:', notif.actionText);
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