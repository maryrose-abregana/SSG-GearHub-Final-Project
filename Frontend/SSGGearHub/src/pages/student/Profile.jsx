import AvatarImage from '../../assets/Avatar.svg';

const getDisplayText = (value, fallback) =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback;

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

const ProfileNavIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

// Menu Row Action & Item Icons
const ChevronRightIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"></polyline>
  </svg>
);

const UserIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);

const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>
);

const AlertCircleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="8" x2="12" y2="12"></line>
    <line x1="12" y1="16" x2="12.01" y2="16"></line>
  </svg>
);

const HelpCircleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </svg>
);

const InfoIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="16" x2="12" y2="12"></line>
    <line x1="12" y1="8" x2="12.01" y2="8"></line>
  </svg>
);

export default function Profile({ user, onNavigate, onLogout }) {
  const fullName = getDisplayText(user?.fullName, 'Student');
  const courseSection = getDisplayText(
    user?.courseSection || user?.course,
    'Course and section not provided'
  );
  const studentId = getDisplayText(user?.studentId, 'Not provided');
  const hasAccountStatus = typeof (user?.accountStatus || user?.status) === 'string'
    && Boolean((user?.accountStatus || user?.status).trim());
  const accountStatus = getDisplayText(
    user?.accountStatus || user?.status,
    'Status not available'
  );
  const statusClass = !hasAccountStatus
    ? 'unknown'
    : accountStatus.toLowerCase() === 'active' ? 'active' : 'unavailable';
  const menuItems = [
    { id: 1, label: 'Personal Information', icon: <UserIcon />, hasChevron: true },
    { id: 2, label: 'Change Password', icon: <LockIcon />, hasChevron: true },
    { id: 3, label: 'Notification Preferences', icon: <BellIcon />, hasChevron: false, target: 'notification-preferences' },
    { id: 4, label: 'My Penalties', icon: <AlertCircleIcon />, hasChevron: false },
    { id: 5, label: 'Help & Support', icon: <HelpCircleIcon />, hasChevron: false },
    { id: 6, label: 'About SSG Gearhub', icon: <InfoIcon />, hasChevron: true },
  ];

  const handleMenuClick = (item) => {
    if (item.target) {
      onNavigate?.(item.target);
      return;
    }
    console.log(`Navigating to ${item.label}`);
  };

  return (
    <div className="mobile-container profile-page">
      <header className="status-bar">
        <span className="status-time">8:00</span>
        <div className="status-icons" aria-hidden="true">
          <SignalIcon />
          <WifiIcon />
          <BatteryIcon />
        </div>
      </header>

      <header className="profile-page-header">
        <button
          type="button"
          className="profile-back-button student-page-back-button"
          aria-label="Back to Home"
          onClick={() => onNavigate?.('home')}
        >
          <BackIcon />
        </button>
        <h1 className="profile-page-title">Profile</h1>
      </header>

      <main className="content-area">
        <section className="profile-card">
          <div className="profile-header">
            <div className="avatar-wrapper">
              <img src={AvatarImage} alt="Profile avatar" className="profile-avatar" />
            </div>
            <div className="user-details">
              <h1 className="user-name">{fullName}</h1>
              <p className="user-course">{courseSection}</p>
              <p className="user-id">Student ID: {studentId}</p>
            </div>
          </div>

          <div className="account-status-box">
            <div className="status-labels">
              <span className="status-title">Account Status</span>
              <span className="status-subtitle">{accountStatus}</span>
            </div>
            <span className={`status-pill ${statusClass}`}>{accountStatus}</span>
          </div>
        </section>

        <div className="menu-list">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="menu-item-button"
              onClick={() => handleMenuClick(item)}
            >
              <div className="menu-item-left">
                <span className="menu-item-icon">{item.icon}</span>
                <span className="menu-item-text">{item.label}</span>
              </div>
              {item.hasChevron && (
                <span className="menu-chevron">
                  <ChevronRightIcon />
                </span>
              )}
            </button>
          ))}
        </div>

        <section className="support-info-section">
          <h2 className="support-title">Help & Support</h2>
          <p className="support-description">
            For account, request or penalty help, visit the SSG Office, CTU Argao Campus.
          </p>
        </section>

        <button type="button" className="logout-button" onClick={onLogout}>
          Logout
        </button>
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
          className="nav-item"
          onClick={() => onNavigate?.('notifications')}
        >
          <NotificationsIcon />
          <span>Notifications</span>
        </button>
        <button
          type="button"
          className="nav-item active"
          aria-current="page"
        >
          <ProfileNavIcon />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
