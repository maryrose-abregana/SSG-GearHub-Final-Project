import { useState } from 'react';
import AvatarImage from '../../assets/Avatar.svg';
import { apiRequest, getApiErrorMessage } from '../../api';
import HelpSupport from './HelpSupport';
import AboutSSG from './AboutSSG';
import MyPenalties from './MyPenalties';
import StudentStatusBar from './StudentStatusBar';
import StudentBottomNav from './StudentBottomNav';

const getDisplayText = (value, fallback) =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback;

const getPersonalProfileForm = (user) => ({
  fullName: user?.fullName || '',
  studentId: user?.studentId || '',
  courseSection: user?.courseSection || user?.course || '',
  email: user?.email || '',
});

const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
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

export default function Profile({ user, token, onNavigate, onLogout, onUserUpdated }) {
  const [activeView, setActiveView] = useState('main');
  const [personalForm, setPersonalForm] = useState(() => getPersonalProfileForm(user));
  const [personalErrors, setPersonalErrors] = useState({});
  const [personalFeedback, setPersonalFeedback] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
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
    { id: 1, label: 'Personal Information', icon: <UserIcon />, hasChevron: true, view: 'personal' },
    { id: 2, label: 'Change Password', icon: <LockIcon />, hasChevron: true, view: 'password' },
    { id: 3, label: 'Notification Preferences', icon: <BellIcon />, hasChevron: false, target: 'notification-preferences' },
    { id: 4, label: 'My Penalties', icon: <AlertCircleIcon />, hasChevron: false, view: 'penalties' },
    { id: 5, label: 'Help & Support', icon: <HelpCircleIcon />, hasChevron: false },
    { id: 6, label: 'About SSG Gearhub', icon: <InfoIcon />, hasChevron: true },
  ];

  const handleMenuClick = (item) => {
    if (item.target) {
      onNavigate?.(item.target);
      return;
    }
    if (item.label === 'Help & Support') {
      setActiveView('help');
      return;
    }
    if (item.label === 'About SSG Gearhub') {
      setActiveView('about');
      return;
    }
    if (item.view === 'personal') {
      setPersonalForm(getPersonalProfileForm(user));
      setPersonalErrors({});
      setPersonalFeedback(null);
      setActiveView('personal');
      return;
    }
    if (item.view) setActiveView(item.view);
  };

  const handlePersonalFieldChange = (event) => {
    const { name, value } = event.target;
    setPersonalForm((current) => ({ ...current, [name]: value }));
    setPersonalErrors((current) => ({ ...current, [name]: '' }));
    setPersonalFeedback(null);
  };

  const handlePersonalCancel = () => {
    setPersonalForm(getPersonalProfileForm(user));
    setPersonalErrors({});
    setPersonalFeedback(null);
    setActiveView('main');
  };

  const handlePersonalSubmit = async (event) => {
    event.preventDefault();
    if (isSavingProfile) return;

    const values = Object.fromEntries(
      Object.entries(personalForm).map(([key, value]) => [key, value.trim()]),
    );
    const errors = {};
    if (!values.fullName) errors.fullName = 'Enter your full name.';
    else if (values.fullName.length > 255) errors.fullName = 'Full Name must be 255 characters or fewer.';
    if (!values.studentId) errors.studentId = 'Enter your Student ID.';
    else if (values.studentId.length > 20) errors.studentId = 'Student ID must be 20 characters or fewer.';
    if (!values.courseSection) errors.courseSection = 'Enter your course and section.';
    else if (values.courseSection.length > 100) errors.courseSection = 'Course / Section must be 100 characters or fewer.';
    if (!values.email) errors.email = 'Enter your email address.';
    else if (values.email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      errors.email = 'Enter a valid email address.';
    }

    setPersonalErrors(errors);
    if (Object.keys(errors).length) {
      setPersonalFeedback({ type: 'error', message: 'Review the highlighted fields.' });
      return;
    }
    if (!token) {
      setPersonalFeedback({ type: 'error', message: 'Your Student session is unavailable. Please sign in again.' });
      return;
    }

    setIsSavingProfile(true);
    setPersonalFeedback({ type: 'loading', message: 'Saving your profile…' });
    try {
      const updatedUser = await apiRequest('/users/me/profile', {
        method: 'PUT',
        token,
        body: values,
      });
      setPersonalForm(getPersonalProfileForm(updatedUser));
      onUserUpdated?.(updatedUser);
      setPersonalFeedback({ type: 'success', message: 'Your profile information was saved.' });
    } catch (error) {
      setPersonalFeedback({ type: 'error', message: getApiErrorMessage(error) });
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="mobile-container profile-page">
      <StudentStatusBar />

      <header className="profile-page-header">
        <h1 className="profile-page-title">Profile</h1>
      </header>

      <main className="content-area">
        {activeView === 'help' ? (
          <HelpSupport BackIcon={BackIcon} onBack={() => setActiveView('main')} />
        ) : activeView === 'about' ? (
          <AboutSSG BackIcon={BackIcon} onBack={() => setActiveView('main')} />
        ) : activeView === 'penalties' ? (
          <MyPenalties token={token} onBack={() => setActiveView('main')} />
        ) : activeView === 'personal' ? (
          <>
            <header className="profile-subpage-header">
              <button type="button" className="profile-back-button student-page-back-button" aria-label="Back to Profile" onClick={handlePersonalCancel}><BackIcon /></button>
              <h2>Personal Information</h2>
            </header>
            <form className="profile-personal-form" onSubmit={handlePersonalSubmit} noValidate>
              {[
                { name: 'fullName', label: 'Full Name', maxLength: 255, autoComplete: 'name' },
                { name: 'studentId', label: 'Student ID', maxLength: 20, autoComplete: 'off' },
                { name: 'courseSection', label: 'Course / Section', maxLength: 100, autoComplete: 'off' },
                { name: 'email', label: 'Email', maxLength: 255, autoComplete: 'email', type: 'email' },
              ].map((field) => (
                <label className="profile-personal-field" htmlFor={`profile-${field.name}`} key={field.name}>
                  <span>{field.label} <span className="profile-required-mark" aria-hidden="true">*</span></span>
                  <input
                    id={`profile-${field.name}`}
                    name={field.name}
                    type={field.type || 'text'}
                    autoComplete={field.autoComplete}
                    maxLength={field.maxLength}
                    required
                    value={personalForm[field.name]}
                    onChange={handlePersonalFieldChange}
                    aria-invalid={Boolean(personalErrors[field.name])}
                    aria-describedby={personalErrors[field.name] ? `profile-${field.name}-error` : undefined}
                    disabled={isSavingProfile}
                  />
                  {personalErrors[field.name] && (
                    <small className="profile-field-error" id={`profile-${field.name}-error`}>{personalErrors[field.name]}</small>
                  )}
                </label>
              ))}
              {personalFeedback && (
                <p className={`profile-form-feedback is-${personalFeedback.type}`} role={personalFeedback.type === 'error' ? 'alert' : 'status'}>
                  {personalFeedback.message}
                </p>
              )}
              <div className="profile-personal-actions">
                <button type="button" className="profile-personal-cancel" onClick={handlePersonalCancel} disabled={isSavingProfile}>Cancel</button>
                <button type="submit" className="profile-personal-save" disabled={isSavingProfile}>
                  {isSavingProfile ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </>
        ) : activeView === 'password' ? (
          <>
            <header style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '2px 0 12px' }}>
              <button type="button" className="profile-back-button student-page-back-button" aria-label="Back to Profile" onClick={() => setActiveView('main')}><BackIcon /></button>
              <h2 style={{ margin: 0, color: '#1f2937', fontSize: 18 }}>Change Password</h2>
            </header>
            <section className="support-info-section" role="status">
              <h2 className="support-title">Password changes unavailable</h2>
              <p className="support-description">The current backend does not provide an authenticated password-change endpoint. No password form or simulated save is available here.</p>
            </section>
          </>
        ) : (
          <>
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
          </>
        )}
      </main>

      <StudentBottomNav currentPage="profile" onNavigate={onNavigate} />
    </div>
  );
}
