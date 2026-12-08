import { useRef, useState } from 'react';
import AvatarImage from '../assets/Avatar.svg';
import ProjectorImage from '../assets/Projector.svg';

const getDisplayText = (value, fallback) =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback;

const DEFAULT_NOTIFICATION_PREFERENCES = {
  requests: true,
  reminders: true,
  penalties: false,
};

const getNotificationStorageId = (user) =>
  user?.id ||
  user?.studentId ||
  user?.email ||
  user?.fullName?.trim() ||
  'current-user';

const getNotificationStorageKey = (user) =>
  `gearhub-notification-preferences:${encodeURIComponent(
    getNotificationStorageId(user)
  )}`;

const loadNotificationPreferences = (user) => {
  try {
    const saved = window.sessionStorage.getItem(getNotificationStorageKey(user));
    if (!saved) return { ...DEFAULT_NOTIFICATION_PREFERENCES };

    const parsed = JSON.parse(saved);
    return {
      requests: typeof parsed.requests === 'boolean'
        ? parsed.requests
        : DEFAULT_NOTIFICATION_PREFERENCES.requests,
      reminders: typeof parsed.reminders === 'boolean'
        ? parsed.reminders
        : DEFAULT_NOTIFICATION_PREFERENCES.reminders,
      penalties: typeof parsed.penalties === 'boolean'
        ? parsed.penalties
        : DEFAULT_NOTIFICATION_PREFERENCES.penalties,
    };
  } catch {
    return { ...DEFAULT_NOTIFICATION_PREFERENCES };
  }
};

const getPenaltyStorageId = (user) =>
  user?.id ||
  user?.studentId ||
  user?.email ||
  user?.fullName?.trim() ||
  'current-user';

const loadPenaltyRecords = (user) => {
  try {
    const key = `gearhub-penalty-records:${encodeURIComponent(
      getPenaltyStorageId(user)
    )}`;
    const saved = window.sessionStorage.getItem(key);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const isResolvedPenalty = (record) => {
  const status = [
    record.status,
    record.paymentStatus,
    record.resolutionStatus,
  ]
    .filter((value) => typeof value === 'string')
    .join(' ')
    .toLowerCase();

  return (
    status.includes('resolved') ||
    status.includes('paid') ||
    status.includes('complete')
  );
};

const getPenaltyAmount = (record) => {
  const amount = record.amount ?? record.assessedAmount;
  if (typeof amount === 'number' && Number.isFinite(amount)) return amount;
  if (typeof amount !== 'string') return null;

  const parsed = Number(amount.replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
};

const formatPenaltyAmount = (amount) =>
  `₱${amount.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const SSGGearHubLogo = () => (
  <svg
    className="about-ssg-logo-svg"
    viewBox="0 0 180 210"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="SSG GearHub Logo"
    role="img"
  >
    <circle cx="86" cy="108" r="66" stroke="#B91C1C" strokeWidth="4.5" fill="#FFFFFF" />
    <g transform="translate(86, 42)">
      <path d="M-8 -30 L8 -30 L10 -22 C13 -21 16 -19 18 -17 L26 -21 L32 -11 L26 -4 C27 -1 27 2 26 5 L32 12 L26 22 L18 18 C16 20 13 22 10 23 L8 31 L-8 31 L-10 23 C-13 22 -16 20 -18 18 L-26 22 L-32 12 L-26 5 C-27 2 -27 -1 -26 -4 L-32 -11 L-26 -21 L-18 -17 C-16 -19 -13 -21 -10 -22 Z" fill="#2D3748" />
      <circle cx="0" cy="0" r="19" fill="#FFFFFF" />
      <circle cx="0" cy="0" r="15" fill="#B91C1C" />
      <circle cx="0" cy="-5" r="4.2" fill="#FFFFFF" />
      <path d="M-8 3 C-5 1 -2 2 0 4 C2 2 5 1 8 3 L8 10 C5 8 2 9 0 11 C-2 9 -5 8 -8 10 Z" fill="#FFFFFF" />
    </g>
    <g transform="translate(115, 86)">
      <path d="M-3 -14 L3 -14 L4 -10 C6 -9 7 -8 9 -7 L12 -9 L15 -4 L12 -1 C12 0 12 2 12 3 L15 6 L12 11 L9 9 C7 10 6 11 4 11 L3 15 L-3 15 L-4 11 C-6 11 -7 10 -9 9 L-12 11 L-15 6 L-12 3 C-12 2 -12 0 -12 -1 L-15 -4 L-12 -9 L-9 -7 C-7 -8 -6 -9 -4 -10 Z" fill="#B91C1C" />
      <circle cx="0" cy="0.5" r="5" fill="#FFFFFF" />
    </g>
    <rect x="42" y="80" width="44" height="58" rx="4" fill="#FFFFFF" stroke="#1F2937" strokeWidth="2.5" />
    <rect x="46" y="85" width="36" height="45" rx="1.5" fill="#F8FAFC" stroke="#475569" strokeWidth="1.2" />
    <circle cx="64" cy="134" r="1.5" fill="#1F2937" />
    <path d="M94 98 V108 C94 115 103 115 103 108 V103" stroke="#1F2937" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <rect x="90" y="90" width="8" height="9" rx="1.5" fill="#334155" />
    <rect x="92" y="86" width="4" height="4" fill="#94A3B8" />
    <g transform="translate(128, 114) rotate(22)">
      <rect x="-4" y="2" width="8" height="24" rx="2" fill="#334155" />
      <circle cx="0" cy="-4" r="8" fill="#E2E8F0" stroke="#1F2937" strokeWidth="2.2" />
      <line x1="-8" y1="-4" x2="8" y2="-4" stroke="#1F2937" strokeWidth="1.8" />
    </g>
    <g transform="translate(68, 118)">
      <rect x="0" y="4" width="42" height="28" rx="4" fill="#334155" stroke="#1F2937" strokeWidth="2" />
      <rect x="13" y="0" width="16" height="6" rx="2" fill="#334155" />
      <circle cx="21" cy="18" r="9" fill="#FFFFFF" stroke="#1F2937" strokeWidth="2" />
      <circle cx="21" cy="18" r="5" fill="#1E293B" />
      <circle cx="34" cy="10" r="2" fill="#E2E8F0" />
    </g>
    <g transform="translate(30, 134)">
      <path d="M4 10 L18 0 L94 0 L108 10 Z" fill="#991B1B" stroke="#1F2937" strokeWidth="2" />
      <path d="M4 10 H108 L102 48 C101 51 98 53 95 53 H17 C14 53 11 51 10 48 Z" fill="#DC2626" stroke="#1F2937" strokeWidth="2.2" />
      <rect x="2" y="10" width="108" height="9" rx="2" fill="#B91C1C" stroke="#1F2937" strokeWidth="2" />
      <rect x="50" y="15" width="12" height="10" rx="2" fill="#F8FAFC" stroke="#1F2937" strokeWidth="2" />
    </g>
    <g transform="translate(134, 174)">
      <circle cx="0" cy="0" r="18" fill="#FFFFFF" />
      <circle cx="0" cy="0" r="15" fill="#B91C1C" stroke="#1F2937" strokeWidth="2" />
      <path d="M-6 0.5 L-2 4.5 L7 -5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  </svg>
);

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

export default function Profile({ user, onNavigate, onLogout, onUpdateUser }) {
  const [activeView, setActiveView] = useState('profile');
  const fileInputRef = useRef(null);
  const actualCourseSection = typeof (user?.courseSection || user?.course) === 'string'
    ? (user.courseSection || user.course).trim()
    : '';
  const savedPhoto = typeof user?.profilePhoto === 'string' ? user.profilePhoto : '';
  const [formData, setFormData] = useState({
    fullName: typeof user?.fullName === 'string' ? user.fullName : '',
    studentId: typeof user?.studentId === 'string' ? user.studentId : '',
    courseSection: actualCourseSection,
    email: typeof user?.email === 'string' ? user.email : '',
  });
  const [photoPreview, setPhotoPreview] = useState(savedPhoto);
  const [changePasswordData, setChangePasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changePasswordError, setChangePasswordError] = useState('');
  const [savedNotificationPreferences, setSavedNotificationPreferences] =
    useState(() => loadNotificationPreferences(user));
  const [notificationPreferences, setNotificationPreferences] =
    useState(() => loadNotificationPreferences(user));
  const [notificationSaveMessage, setNotificationSaveMessage] = useState('');

  const courseOptions = [
    'BSIT - 3A',
    'BSIT - 3B',
    'BSIT - 4A',
    'BSCS - 3A',
    'BSIS - 3A',
  ];
  if (actualCourseSection && !courseOptions.includes(actualCourseSection)) {
    courseOptions.push(actualCourseSection);
  }

  const fullName = getDisplayText(user?.fullName, 'Student');
  const courseSection = getDisplayText(
    user?.courseSection || user?.course,
    'Course and section not provided'
  );
  const studentId = getDisplayText(user?.studentId, 'Not provided');
  const accountStatus = getDisplayText(
    user?.accountStatus || user?.status,
    'Unavailable'
  );
  const statusClass = accountStatus.toLowerCase() === 'active' ? 'active' : 'unavailable';
  const menuItems = [
    { id: 1, label: 'Personal Information', icon: <UserIcon />, hasChevron: true },
    { id: 2, label: 'Change Password', icon: <LockIcon />, hasChevron: true },
    { id: 3, label: 'Notification Preferences', icon: <BellIcon />, hasChevron: false },
    { id: 4, label: 'My Penalties', icon: <AlertCircleIcon />, hasChevron: false },
    { id: 5, label: 'Help & Support', icon: <HelpCircleIcon />, hasChevron: false },
    { id: 6, label: 'About SSG Gearhub', icon: <InfoIcon />, hasChevron: true },
  ];

  const resetPersonalForm = () => {
    setFormData({
      fullName: typeof user?.fullName === 'string' ? user.fullName : '',
      studentId: typeof user?.studentId === 'string' ? user.studentId : '',
      courseSection: typeof (user?.courseSection || user?.course) === 'string'
        ? (user.courseSection || user.course).trim()
        : '',
      email: typeof user?.email === 'string' ? user.email : '',
    });
    setPhotoPreview(savedPhoto);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openPersonalInformation = () => {
    clearChangePasswordForm();
    resetPersonalForm();
    setActiveView('personal-information');
  };

  const returnToProfileMenu = () => {
    resetPersonalForm();
    clearChangePasswordForm();
    setActiveView('profile');
  };

  const clearChangePasswordForm = () => {
    setChangePasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setChangePasswordError('');
  };

  const openChangePassword = () => {
    clearChangePasswordForm();
    setActiveView('change-password');
  };

  const openNotificationPreferences = () => {
    clearChangePasswordForm();
    resetPersonalForm();
    const savedPreferences = loadNotificationPreferences(user);
    setSavedNotificationPreferences(savedPreferences);
    setNotificationPreferences(savedPreferences);
    setNotificationSaveMessage('');
    setActiveView('notification-preferences');
  };

  const openMyPenalties = () => {
    clearChangePasswordForm();
    resetPersonalForm();
    setActiveView('my-penalties');
  };

  const openHelpAndSupport = () => {
    clearChangePasswordForm();
    resetPersonalForm();
    setActiveView('help-support');
  };

  const openAboutSSG = () => {
    clearChangePasswordForm();
    resetPersonalForm();
    setActiveView('about-ssg');
  };

  const handleMenuClick = (label) => {
    if (label === 'Personal Information') {
      openPersonalInformation();
      return;
    }
    if (label === 'Change Password') {
      openChangePassword();
      return;
    }
    if (label === 'Notification Preferences') {
      openNotificationPreferences();
      return;
    }
    if (label === 'My Penalties') {
      openMyPenalties();
      return;
    }
    if (label === 'Help & Support') {
      openHelpAndSupport();
      return;
    }
    if (label === 'About SSG Gearhub') {
      openAboutSSG();
    }
  };

  const handlePersonalChange = (field) => (event) => {
    setFormData((current) => ({
      ...current,
      [field]: event.target.value,
    }));
  };

  const handlePhotoSelection = (event) => {
    const [file] = event.target.files;
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsDataURL(file);
  };

  const handlePersonalSubmit = (event) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;

    const updatedUser = {
      fullName: formData.fullName.trim(),
      studentId: formData.studentId.trim(),
      courseSection: formData.courseSection.trim(),
      course: formData.courseSection.trim(),
      email: formData.email.trim(),
      profilePhoto: photoPreview,
    };

    onUpdateUser?.(updatedUser);
    setActiveView('profile');
    window.alert('Personal information updated successfully.');
  };

  const handleChangePasswordChange = (field) => (event) => {
    setChangePasswordData((current) => ({
      ...current,
      [field]: event.target.value,
    }));
    if (changePasswordError) setChangePasswordError('');
  };

  const handleChangePasswordSubmit = (event) => {
    event.preventDefault();

    if (
      !changePasswordData.currentPassword ||
      !changePasswordData.newPassword ||
      !changePasswordData.confirmPassword
    ) {
      setChangePasswordError('Please complete all password fields.');
      return;
    }

    if (changePasswordData.newPassword !== changePasswordData.confirmPassword) {
      setChangePasswordError('New Password and Confirm Password must match.');
      return;
    }

    clearChangePasswordForm();
    setActiveView('profile');
    window.alert(
      'Frontend demonstration completed. Your account password was not changed.'
    );
  };

  const hasUnsavedNotificationChanges =
    notificationPreferences.requests !== savedNotificationPreferences.requests ||
    notificationPreferences.reminders !== savedNotificationPreferences.reminders ||
    notificationPreferences.penalties !== savedNotificationPreferences.penalties;

  const handleNotificationToggle = (key) => {
    setNotificationPreferences((current) => ({
      ...current,
      [key]: !current[key],
    }));
    setNotificationSaveMessage('');
  };

  const handleNotificationSave = (event) => {
    event.preventDefault();

    try {
      window.sessionStorage.setItem(
        getNotificationStorageKey(user),
        JSON.stringify(notificationPreferences)
      );
      setSavedNotificationPreferences(notificationPreferences);
      setNotificationSaveMessage(
        'Preferences saved for this browser tab. This is a frontend demonstration.'
      );
    } catch {
      setNotificationSaveMessage(
        'Preferences could not be saved in this browser tab.'
      );
    }
  };

  const handleNotificationCancel = () => {
    setNotificationPreferences(savedNotificationPreferences);
    setNotificationSaveMessage('');
    setActiveView('profile');
  };

  const penaltyRecords = loadPenaltyRecords(user);
  const outstandingPenaltyAmount = penaltyRecords.reduce((total, record) => {
    if (isResolvedPenalty(record)) return total;
    return total + (getPenaltyAmount(record) ?? 0);
  }, 0);
  const hasOutstandingPenaltyAmount = penaltyRecords.some(
    (record) =>
      !isResolvedPenalty(record) && getPenaltyAmount(record) !== null
  );

  return (
    <div className="mobile-container profile-page">
      <main className="content-area">
        {activeView === 'profile' ? (
          <>
            <section className="profile-card">
              <div className="profile-header">
                <div className="avatar-wrapper">
                  <img
                    src={savedPhoto || AvatarImage}
                    alt="Profile avatar"
                    className="profile-avatar"
                  />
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
                  onClick={() => handleMenuClick(item.label)}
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
        ) : activeView === 'personal-information' ? (
          <div className="personal-info-container">
            <header className="personal-info-header">
              <button
                type="button"
                className="personal-info-back-button"
                aria-label="Return to profile menu"
                onClick={returnToProfileMenu}
              >
                <BackIcon />
              </button>
              <h1 className="personal-info-title">Personal Information</h1>
            </header>

            {/* =========================================================
                PERSONAL INFORMATION SECTION
            ========================================================= */}
            <section className="personal-info-content">
              <div className="personal-avatar-section">
                <div className="personal-avatar-wrapper">
                  <img
                    src={photoPreview || AvatarImage}
                    alt="Selected profile"
                    className="personal-avatar-image"
                  />
                  <button
                    type="button"
                    className="personal-camera-badge"
                    aria-label="Select profile photo"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </button>
                </div>
                <button
                  type="button"
                  className="personal-change-photo"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change Photo
                </button>
                <input
                  ref={fileInputRef}
                  className="personal-photo-input"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelection}
                  aria-label="Choose profile photo"
                />
              </div>

              <form className="personal-info-form" onSubmit={handlePersonalSubmit}>
                <div className="personal-form-card">
                  <div className="personal-form-group">
                    <label htmlFor="personal-full-name">
                      Full Name <span className="personal-required">*</span>
                    </label>
                    <input
                      id="personal-full-name"
                      type="text"
                      value={formData.fullName}
                      onChange={handlePersonalChange('fullName')}
                      required
                    />
                  </div>

                  <div className="personal-form-group">
                    <label htmlFor="personal-student-id">
                      Student ID <span className="personal-required">*</span>
                    </label>
                    <input
                      id="personal-student-id"
                      type="text"
                      value={formData.studentId}
                      onChange={handlePersonalChange('studentId')}
                      required
                    />
                  </div>

                  <div className="personal-form-group">
                    <label htmlFor="personal-course-section">
                      Course / Section <span className="personal-required">*</span>
                    </label>
                    <div className="personal-select-wrapper">
                      <select
                        id="personal-course-section"
                        value={formData.courseSection}
                        onChange={handlePersonalChange('courseSection')}
                        required
                      >
                        {formData.courseSection &&
                          !courseOptions.includes(formData.courseSection) && (
                            <option value={formData.courseSection}>
                              {formData.courseSection}
                            </option>
                          )}
                        {courseOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      <svg className="personal-select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </div>

                  <div className="personal-form-group">
                    <label htmlFor="personal-email">
                      Email <span className="personal-required">*</span>
                    </label>
                    <input
                      id="personal-email"
                      type="email"
                      value={formData.email}
                      onChange={handlePersonalChange('email')}
                      required
                    />
                  </div>
                </div>

                <div className="personal-actions-stack">
                  <button type="submit" className="personal-save-button">
                    Save Changes
                  </button>
                  <button
                    type="button"
                    className="personal-cancel-button"
                    onClick={returnToProfileMenu}
                  >
                    Cancel
                  </button>
                </div>
              </form>

              <p className="personal-helper-note">
                * Required. Check all required fields and use a valid email before saving.
              </p>
            </section>
          </div>
        ) : activeView === 'notification-preferences' ? (
          <div className="notification-prefs-container">
            <header className="notification-prefs-header">
              <button
                type="button"
                className="notification-prefs-back-button"
                aria-label="Return to profile menu"
                onClick={returnToProfileMenu}
              >
                <BackIcon />
              </button>
              <h1 className="notification-prefs-title">
                Notification Preferences
              </h1>
            </header>

            {/* =========================================================
                NOTIFICATION PREFERENCES SECTION
            ========================================================= */}
            <section className="notification-prefs-content">
              <p className="notification-prefs-subtitle">
                Choose which notification categories you receive.
              </p>

              <section
                className={`notification-prefs-unsaved-banner ${
                  hasUnsavedNotificationChanges ? 'is-dirty' : ''
                }`}
                role="status"
              >
                <h2>Changes are not saved yet</h2>
                <p>
                  Select Save to apply these preferences. Cancel leaves your saved
                  preferences unchanged.
                </p>
              </section>

              <form
                className="notification-prefs-form"
                onSubmit={handleNotificationSave}
              >
                <section className="notification-prefs-card">
                  {[
                    {
                      key: 'requests',
                      title: 'Requests',
                      description: 'Request submissions and status updates.',
                    },
                    {
                      key: 'reminders',
                      title: 'Reminders',
                      description: 'Borrowing and return reminders.',
                    },
                    {
                      key: 'penalties',
                      title: 'Penalties',
                      description: 'Updates about penalties recorded by the office.',
                    },
                  ].map((category, index, categories) => {
                    const isOn = Boolean(notificationPreferences[category.key]);
                    return (
                      <div key={category.key}>
                        <div className="notification-pref-row">
                          <div className="notification-pref-info">
                            <span className="notification-pref-title">
                              {category.title}
                            </span>
                            <span className="notification-pref-description">
                              {category.description}
                            </span>
                          </div>
                          <div className="notification-pref-toggle-group">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isOn}
                              aria-label={`${category.title} notifications`}
                              className={`notification-toggle-switch ${
                                isOn ? 'on' : 'off'
                              }`}
                              onClick={() =>
                                handleNotificationToggle(category.key)
                              }
                            >
                              <span className="notification-toggle-thumb" />
                            </button>
                            <span className="notification-toggle-state">
                              {isOn ? 'On' : 'Off'}
                            </span>
                          </div>
                        </div>
                        {index < categories.length - 1 && (
                          <div className="notification-pref-divider" />
                        )}
                      </div>
                    );
                  })}
                </section>

                {notificationSaveMessage && (
                  <p className="notification-prefs-save-message" role="status">
                    {notificationSaveMessage}
                  </p>
                )}

                <p className="notification-prefs-helper-note">
                  These categories match Notifications: Requests, Reminders and Penalties.
                </p>

                <div className="notification-prefs-actions-stack">
                  <button type="submit" className="notification-prefs-save-button">
                    Save
                  </button>
                  <button
                    type="button"
                    className="notification-prefs-cancel-button"
                    onClick={handleNotificationCancel}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          </div>
        ) : activeView === 'my-penalties' ? (
          <div className="my-penalties-container">
            <header className="my-penalties-header">
              <button
                type="button"
                className="my-penalties-back-button"
                aria-label="Return to profile menu"
                onClick={returnToProfileMenu}
              >
                <BackIcon />
              </button>
              <h1 className="my-penalties-title">My Penalties</h1>
            </header>

            {/* =========================================================
                MY PENALTIES SECTION
            ========================================================= */}
            <section className="my-penalties-content">
              <section className="my-penalties-card">
                <div className="my-penalties-card-header">
                  <h2>Outstanding Balance</h2>
                  <span className="my-penalties-badge my-penalties-badge-info">
                    {penaltyRecords.length === 0
                      ? 'None assessed'
                      : hasOutstandingPenaltyAmount
                        ? 'Assessed'
                        : 'No outstanding amount'}
                  </span>
                </div>
                {penaltyRecords.length === 0 ? (
                  <>
                    <p className="my-penalties-balance-heading">None assessed</p>
                    <p className="my-penalties-card-description">
                      No penalty amount has been assessed for this user. This does
                      not indicate a paid or resolved penalty.
                    </p>
                  </>
                ) : hasOutstandingPenaltyAmount ? (
                  <>
                    <p className="my-penalties-balance-heading">
                      {formatPenaltyAmount(outstandingPenaltyAmount)}
                    </p>
                    <p className="my-penalties-card-description">
                      Outstanding assessed amount from the available frontend records.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="my-penalties-balance-heading">None outstanding</p>
                    <p className="my-penalties-card-description">
                      Available penalty records are resolved or do not include an outstanding amount.
                    </p>
                  </>
                )}
              </section>

              <section className="my-penalties-card">
                <div className="my-penalties-card-header">
                  <h2>
                    {penaltyRecords.length === 0
                      ? 'Illustrative History'
                      : 'Penalty History'}
                  </h2>
                  {penaltyRecords.length === 0 && (
                    <span className="my-penalties-badge my-penalties-badge-warning">
                      Illustrative Demo
                    </span>
                  )}
                </div>

                {penaltyRecords.length === 0 ? (
                  <div className="my-penalties-history-inner-card">
                    <div className="my-penalties-thumb-wrapper">
                      <img
                        src={ProjectorImage}
                        alt="Projector"
                        className="my-penalties-thumbnail"
                        loading="lazy"
                      />
                    </div>
                    <div className="my-penalties-history-details">
                      <h3>Projector #01</h3>
                      <p>Illustrative Demo – Not an Actual Assessment</p>
                      <p>Reason: Late return</p>
                      <p>Assessment date: Not provided</p>
                      <p>Amount: ₱50.00 | Status: Unpaid</p>
                      <p>Excluded from the actual outstanding balance.</p>
                      <div className="my-penalties-badges-row">
                        <span className="my-penalties-badge my-penalties-badge-danger">
                          Unpaid
                        </span>
                        <span className="my-penalties-badge my-penalties-badge-warning">
                          Illustrative
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  penaltyRecords.map((record, index) => {
                    const status =
                      record.status ||
                      record.paymentStatus ||
                      record.resolutionStatus ||
                      'Status not provided';
                    const amount = getPenaltyAmount(record);

                    return (
                      <div
                        key={
                          record.id ||
                          `${record.equipmentName || 'penalty'}-${index}`
                        }
                        className="my-penalties-history-inner-card"
                      >
                        <div className="my-penalties-history-details">
                          {record.equipmentName && (
                            <h3>{record.equipmentName}</h3>
                          )}
                          {record.reason && <p>Reason: {record.reason}</p>}
                          {(record.assessmentDate ||
                            record.recordedDate ||
                            record.date) && (
                            <p>
                              Assessment date:{' '}
                              {record.assessmentDate ||
                                record.recordedDate ||
                                record.date}
                            </p>
                          )}
                          {amount !== null && (
                            <p>Amount: {formatPenaltyAmount(amount)}</p>
                          )}
                          <p>Status: {status}</p>
                          <div className="my-penalties-badges-row">
                            <span
                              className={`my-penalties-badge ${
                                isResolvedPenalty(record)
                                  ? 'my-penalties-badge-info'
                                  : 'my-penalties-badge-danger'
                              }`}
                            >
                              {status}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </section>

              <section className="my-penalties-card">
                <h2>Office Contact</h2>
                <p className="my-penalties-card-description">
                  For an assessment or clarification, visit the SSG Office, CTU Argao Campus.
                </p>
              </section>

              <p className="my-penalties-footer-note">
                Unassessed: no amount assessed. Assessed: amount recorded by the office.
                Resolved: resolution recorded by the office.
              </p>
            </section>
          </div>
        ) : activeView === 'help-support' ? (
          <div className="help-support-container">
            <header className="help-support-header">
              <button
                type="button"
                className="help-support-back-button"
                aria-label="Return to profile menu"
                onClick={returnToProfileMenu}
              >
                <BackIcon />
              </button>
              <h1 className="help-support-title">Help &amp; Support</h1>
            </header>

            {/* =========================================================
                HELP & SUPPORT SECTION
            ========================================================= */}
            <section className="help-support-content">
              <p className="help-support-portal-subtitle">
                SSG GearHub · Student Portal
              </p>

              <section className="help-support-card help-support-office-card">
                <div className="help-support-office-header">
                  <span className="help-support-pin-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z" />
                    </svg>
                  </span>
                  <div className="help-support-office-title-group">
                    <h2>SSG Office</h2>
                    <p>CTU Argao Campus</p>
                  </div>
                </div>
                <p className="help-support-card-description">
                  For account, request or penalty help, visit the SSG Office, CTU Argao Campus.
                </p>
              </section>

              <section className="help-support-faq-section">
                <h2>Common questions</h2>
                <div className="help-support-faq-list">
                  <article className="help-support-card help-support-faq-card">
                    <h3>How do I request equipment?</h3>
                    <p>
                      Choose equipment in Browse, complete the required fields,
                      then review and submit your request. Submitting is not approval;
                      this demo updates request status automatically for the walkthrough.
                    </p>
                  </article>

                  <article className="help-support-card help-support-faq-card">
                    <h3>Where can I check my request?</h3>
                    <p>
                      Open My Requests to see Pending, Active Borrowings, Return
                      Pending and History. Check Notifications for request updates.
                    </p>
                  </article>

                  <article className="help-support-card help-support-faq-card">
                    <h3>When is my return completed?</h3>
                    <p>
                      Bring the equipment to the SSG Office. A return request alone
                      does not complete the return; the return must be confirmed
                      through the app's walkthrough for the record to be completed.
                    </p>
                  </article>

                  <article className="help-support-card help-support-faq-card">
                    <h3>Who can help with my account or penalties?</h3>
                    <p>
                      For account, request or penalty help, visit the SSG Office,
                      CTU Argao Campus.
                    </p>
                  </article>
                </div>
              </section>

              <section className="help-support-actions-section">
                <button
                  type="button"
                  className="help-support-back-profile-button"
                  onClick={returnToProfileMenu}
                >
                  Back to Profile
                </button>
              </section>
            </section>
          </div>
        ) : activeView === 'about-ssg' ? (
          <div className="about-ssg-container">
            <header className="about-ssg-header">
              <button
                type="button"
                className="about-ssg-back-button"
                onClick={returnToProfileMenu}
                aria-label="Go back"
              >
                <BackIcon />
              </button>
              <h1 className="about-ssg-header-title">About SSG GearHub</h1>
            </header>

            {/* =========================================================
                ABOUT SSG GEARHUB SECTION
            ========================================================= */}
            <main className="about-ssg-main">
              <section className="about-ssg-hero" aria-label="SSG GearHub Identity">
                <div className="about-ssg-logo-wrap">
                  <SSGGearHubLogo />
                </div>
                <div className="about-ssg-brand-text">
                  <div className="about-ssg-brand-title">
                    <span className="brand-ssg">SSG</span>
                    <span className="brand-gearhub">GearHub</span>
                  </div>
                  <p className="about-ssg-tagline">Borrow. Use. Return. Respect.</p>
                  <p className="about-ssg-subtitle">
                    SSG Equipment Borrowing
                    <br />
                    and Management System
                  </p>
                </div>
              </section>

              <section className="about-ssg-card" aria-labelledby="about-system-heading">
                <h2 id="about-system-heading" className="about-ssg-card-title">
                  About the System
                </h2>
                <p className="about-ssg-card-body">
                  SSG GearHub provides a convenient way for students to view,
                  request, and track school equipment. The system aims to make the
                  borrowing process easier, faster, and more organized for everyone.
                </p>
              </section>

              <section className="about-ssg-location" aria-label="SSG Office Location">
                <span className="about-ssg-pin" aria-hidden="true">
                  <svg
                    width="18"
                    height="22"
                    viewBox="0 0 24 28"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 1.5C6.75 1.5 2.5 5.75 2.5 11C2.5 18.1 12 26.5 12 26.5C12 26.5 21.5 18.1 21.5 11C21.5 5.75 17.25 1.5 12 1.5Z"
                      fill="#DC2626"
                      stroke="#1F2937"
                      strokeWidth="1.6"
                    />
                    <circle cx="12" cy="11" r="3.4" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.4" />
                  </svg>
                </span>
                <div className="about-ssg-location-text">
                  <p className="about-ssg-location-title">SSG Office</p>
                  <p className="about-ssg-location-detail">Cebu Technological University</p>
                  <p className="about-ssg-location-detail">Argao Campus</p>
                </div>
              </section>
            </main>
          </div>
        ) : (
          <div className="change-password-container">
            <header className="change-password-header">
              <button
                type="button"
                className="change-password-back-button"
                aria-label="Return to profile menu"
                onClick={returnToProfileMenu}
              >
                <BackIcon />
              </button>
              <h1 className="change-password-title">Change Password</h1>
            </header>

            {/* =========================================================
                CHANGE PASSWORD SECTION
            ========================================================= */}
            <section className="change-password-content">
              <form
                className="change-password-form"
                onSubmit={handleChangePasswordSubmit}
              >
                <div className="change-password-form-card">
                  <div className="change-password-form-group">
                    <label htmlFor="change-current-password">
                      Current Password<span className="change-password-required">*</span>
                    </label>
                    <input
                      id="change-current-password"
                      type="password"
                      placeholder="Enter current password"
                      value={changePasswordData.currentPassword}
                      onChange={handleChangePasswordChange('currentPassword')}
                      autoComplete="current-password"
                      required
                    />
                  </div>

                  <div className="change-password-form-group">
                    <label htmlFor="change-new-password">
                      New Password<span className="change-password-required">*</span>
                    </label>
                    <input
                      id="change-new-password"
                      type="password"
                      placeholder="Enter new password"
                      value={changePasswordData.newPassword}
                      onChange={handleChangePasswordChange('newPassword')}
                      autoComplete="new-password"
                      required
                    />
                  </div>

                  <div className="change-password-form-group">
                    <label htmlFor="change-confirm-password">
                      Confirm Password<span className="change-password-required">*</span>
                    </label>
                    <input
                      id="change-confirm-password"
                      type="password"
                      placeholder="Re-enter new password"
                      value={changePasswordData.confirmPassword}
                      onChange={handleChangePasswordChange('confirmPassword')}
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>

                {changePasswordError && (
                  <p className="change-password-error" role="alert">
                    {changePasswordError}
                  </p>
                )}

                <div className="change-password-actions-stack">
                  <button type="submit" className="change-password-save-button">
                    Save Changes
                  </button>
                  <button
                    type="button"
                    className="change-password-cancel-button"
                    onClick={returnToProfileMenu}
                  >
                    Cancel
                  </button>
                </div>
              </form>

              <p className="change-password-helper-note">
                * Required. Password requirements are defined by the school. Confirm Password must match New Password.
              </p>
            </section>
          </div>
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