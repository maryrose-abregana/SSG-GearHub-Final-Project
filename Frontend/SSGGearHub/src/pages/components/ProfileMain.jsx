import AvatarImage from '../../assets/Avatar.svg';
const getDisplayText = (value, fallback) => typeof value === 'string' && value.trim() ? value.trim() : fallback;
const ChevronRightIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"></polyline>
  </svg>;
const UserIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>;
const LockIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>;
const BellIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>;
const AlertCircleIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="8" x2="12" y2="12"></line>
    <line x1="12" y1="16" x2="12.01" y2="16"></line>
  </svg>;
const HelpCircleIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </svg>;
const InfoIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="16" x2="12" y2="12"></line>
    <line x1="12" y1="8" x2="12.01" y2="8"></line>
  </svg>;
export default function ProfileMain({
  user,
  onSelectView,
  onLogout
}) {
  const savedPhoto = typeof user?.profilePhoto === 'string' ? user.profilePhoto : '';
  const fullName = getDisplayText(user?.fullName, 'Student');
  const courseSection = getDisplayText(user?.courseSection || user?.course, 'Course and section not provided');
  const studentId = getDisplayText(user?.studentId, 'Not provided');
  const accountStatus = getDisplayText(user?.accountStatus || user?.status, 'Unavailable');
  const statusClass = accountStatus.toLowerCase() === 'active' ? 'active' : 'unavailable';
  const menuItems = [{
    id: 1,
    label: 'Personal Information',
    icon: <UserIcon />,
    hasChevron: true
  }, {
    id: 2,
    label: 'Change Password',
    icon: <LockIcon />,
    hasChevron: true
  }, {
    id: 3,
    label: 'Notification Preferences',
    icon: <BellIcon />,
    hasChevron: false
  }, {
    id: 4,
    label: 'My Penalties',
    icon: <AlertCircleIcon />,
    hasChevron: false
  }, {
    id: 5,
    label: 'Help & Support',
    icon: <HelpCircleIcon />,
    hasChevron: false
  }, {
    id: 6,
    label: 'About SSG Gearhub',
    icon: <InfoIcon />,
    hasChevron: true
  }];
  return <>
    <section className="profile-card">
      <div className="profile-header">
        <div className="avatar-wrapper">
          <img src={savedPhoto || AvatarImage} alt="Profile avatar" className="profile-avatar" />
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
      {menuItems.map(item => <button key={item.id} type="button" className="menu-item-button" onClick={() => onSelectView(item.label)}>
          <div className="menu-item-left">
            <span className="menu-item-icon">{item.icon}</span>
            <span className="menu-item-text">{item.label}</span>
          </div>
          {item.hasChevron && <span className="menu-chevron">
              <ChevronRightIcon />
            </span>}
        </button>)}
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
  </>;
}
