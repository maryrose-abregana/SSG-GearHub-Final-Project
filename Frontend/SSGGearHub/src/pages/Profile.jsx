import { useRef, useState } from 'react';
import ProfileMain from './components/ProfileMain';
import PersonalInformation from './components/PersonalInformation';
import ChangePassword from './components/ChangePassword';
import NotificationPreferences from './components/NotificationPreferences';
import MyPenalties from './components/MyPenalties';
import HelpSupport from './components/HelpSupport';
import AboutSSG from './components/AboutSSG';
const DEFAULT_NOTIFICATION_PREFERENCES = {
  requests: true,
  reminders: true,
  penalties: false
};
const getNotificationStorageId = user => user?.id || user?.studentId || user?.email || user?.fullName?.trim() || 'current-user';
const getNotificationStorageKey = user => `gearhub-notification-preferences:${encodeURIComponent(getNotificationStorageId(user))}`;
const loadNotificationPreferences = user => {
  try {
    const saved = window.sessionStorage.getItem(getNotificationStorageKey(user));
    if (!saved) return {
      ...DEFAULT_NOTIFICATION_PREFERENCES
    };
    const parsed = JSON.parse(saved);
    return {
      requests: typeof parsed.requests === 'boolean' ? parsed.requests : DEFAULT_NOTIFICATION_PREFERENCES.requests,
      reminders: typeof parsed.reminders === 'boolean' ? parsed.reminders : DEFAULT_NOTIFICATION_PREFERENCES.reminders,
      penalties: typeof parsed.penalties === 'boolean' ? parsed.penalties : DEFAULT_NOTIFICATION_PREFERENCES.penalties
    };
  } catch {
    return {
      ...DEFAULT_NOTIFICATION_PREFERENCES
    };
  }
};
const getPenaltyStorageId = user => user?.id || user?.studentId || user?.email || user?.fullName?.trim() || 'current-user';
const loadPenaltyRecords = user => {
  try {
    const key = `gearhub-penalty-records:${encodeURIComponent(getPenaltyStorageId(user))}`;
    const saved = window.sessionStorage.getItem(key);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};
const BackIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>;

// Navigation SVG Icons
const HomeIcon = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>;
const BrowseIcon = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>;
const RequestsIcon = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>;
const NotificationsIcon = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>;
const ProfileNavIcon = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>;

export default function Profile({
  user,
  onNavigate,
  onLogout,
  onUpdateUser
}) {
  const [activeView, setActiveView] = useState('profile');
  const fileInputRef = useRef(null);
  const actualCourseSection = typeof (user?.courseSection || user?.course) === 'string' ? (user.courseSection || user.course).trim() : '';
  const savedPhoto = typeof user?.profilePhoto === 'string' ? user.profilePhoto : '';
  const [formData, setFormData] = useState({
    fullName: typeof user?.fullName === 'string' ? user.fullName : '',
    studentId: typeof user?.studentId === 'string' ? user.studentId : '',
    courseSection: actualCourseSection,
    email: typeof user?.email === 'string' ? user.email : ''
  });
  const [photoPreview, setPhotoPreview] = useState(savedPhoto);
  const [changePasswordData, setChangePasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [changePasswordError, setChangePasswordError] = useState('');
  const [savedNotificationPreferences, setSavedNotificationPreferences] = useState(() => loadNotificationPreferences(user));
  const [notificationPreferences, setNotificationPreferences] = useState(() => loadNotificationPreferences(user));
  const [notificationSaveMessage, setNotificationSaveMessage] = useState('');
  const courseOptions = ['BSIT - 3A', 'BSIT - 3B', 'BSIT - 4A', 'BSCS - 3A', 'BSIS - 3A'];
  if (actualCourseSection && !courseOptions.includes(actualCourseSection)) {
    courseOptions.push(actualCourseSection);
  }
  const resetPersonalForm = () => {
    setFormData({
      fullName: typeof user?.fullName === 'string' ? user.fullName : '',
      studentId: typeof user?.studentId === 'string' ? user.studentId : '',
      courseSection: typeof (user?.courseSection || user?.course) === 'string' ? (user.courseSection || user.course).trim() : '',
      email: typeof user?.email === 'string' ? user.email : ''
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
      confirmPassword: ''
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
  const handleMenuClick = label => {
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
  const handlePersonalChange = field => event => {
    setFormData(current => ({
      ...current,
      [field]: event.target.value
    }));
  };
  const handlePhotoSelection = event => {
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
  const handlePersonalSubmit = event => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const updatedUser = {
      fullName: formData.fullName.trim(),
      studentId: formData.studentId.trim(),
      courseSection: formData.courseSection.trim(),
      course: formData.courseSection.trim(),
      email: formData.email.trim(),
      profilePhoto: photoPreview
    };
    onUpdateUser?.(updatedUser);
    setActiveView('profile');
    window.alert('Personal information updated successfully.');
  };
  const handleChangePasswordChange = field => event => {
    setChangePasswordData(current => ({
      ...current,
      [field]: event.target.value
    }));
    if (changePasswordError) setChangePasswordError('');
  };
  const handleChangePasswordSubmit = event => {
    event.preventDefault();
    if (!changePasswordData.currentPassword || !changePasswordData.newPassword || !changePasswordData.confirmPassword) {
      setChangePasswordError('Please complete all password fields.');
      return;
    }
    if (changePasswordData.newPassword !== changePasswordData.confirmPassword) {
      setChangePasswordError('New Password and Confirm Password must match.');
      return;
    }
    clearChangePasswordForm();
    setActiveView('profile');
    window.alert('Frontend demonstration completed. Your account password was not changed.');
  };
  const hasUnsavedNotificationChanges = notificationPreferences.requests !== savedNotificationPreferences.requests || notificationPreferences.reminders !== savedNotificationPreferences.reminders || notificationPreferences.penalties !== savedNotificationPreferences.penalties;
  const handleNotificationToggle = key => {
    setNotificationPreferences(current => ({
      ...current,
      [key]: !current[key]
    }));
    setNotificationSaveMessage('');
  };
  const handleNotificationSave = event => {
    event.preventDefault();
    try {
      window.sessionStorage.setItem(getNotificationStorageKey(user), JSON.stringify(notificationPreferences));
      setSavedNotificationPreferences(notificationPreferences);
      setNotificationSaveMessage('Preferences saved for this browser tab. This is a frontend demonstration.');
    } catch {
      setNotificationSaveMessage('Preferences could not be saved in this browser tab.');
    }
  };
  const handleNotificationCancel = () => {
    setNotificationPreferences(savedNotificationPreferences);
    setNotificationSaveMessage('');
    setActiveView('profile');
  };
  const penaltyRecords = loadPenaltyRecords(user);
  return <div className="mobile-container profile-page">
      {/* =========================================================
    PROFILE MAIN CONTROLLER
========================================================= */}
      <main className="content-area">
        {/* =========================================================
    PROFILE VIEW NAVIGATION
========================================================= */}
        {activeView === 'profile' && <>
            {/* =========================================================
    PROFILE MAIN SECTION
========================================================= */}
            <ProfileMain user={user} onSelectView={handleMenuClick} onLogout={onLogout} />
          </>}
        {activeView === 'personal-information' && <>
            {/* =========================================================
    PERSONAL INFORMATION SECTION
========================================================= */}
            <PersonalInformation BackIcon={BackIcon} onBack={returnToProfileMenu} formData={formData} photoPreview={photoPreview} fileInputRef={fileInputRef} onPhotoSelection={handlePhotoSelection} courseOptions={courseOptions} onPersonalChange={handlePersonalChange} onSubmit={handlePersonalSubmit} />
          </>}
        {activeView === 'change-password' && <>
            {/* =========================================================
    CHANGE PASSWORD SECTION
========================================================= */}
            <ChangePassword BackIcon={BackIcon} onBack={returnToProfileMenu} formData={changePasswordData} error={changePasswordError} onChange={handleChangePasswordChange} onSubmit={handleChangePasswordSubmit} />
          </>}
        {activeView === 'notification-preferences' && <>
            {/* =========================================================
    NOTIFICATION PREFERENCES SECTION
========================================================= */}
            <NotificationPreferences BackIcon={BackIcon} onBack={returnToProfileMenu} hasUnsavedChanges={hasUnsavedNotificationChanges} saveMessage={notificationSaveMessage} onSave={handleNotificationSave} preferences={notificationPreferences} onToggle={handleNotificationToggle} onCancel={handleNotificationCancel} />
          </>}
        {activeView === 'my-penalties' && <>
            {/* =========================================================
    MY PENALTIES SECTION
========================================================= */}
            <MyPenalties BackIcon={BackIcon} onBack={returnToProfileMenu} penaltyRecords={penaltyRecords} />
          </>}
        {activeView === 'help-support' && <>
            {/* =========================================================
    HELP & SUPPORT SECTION
========================================================= */}
            <HelpSupport BackIcon={BackIcon} onBack={returnToProfileMenu} />
          </>}
        {activeView === 'about-ssg' && <>
            {/* =========================================================
    ABOUT SSG GEARHUB SECTION
========================================================= */}
            <AboutSSG BackIcon={BackIcon} onBack={returnToProfileMenu} />
          </>}
      </main>
      <nav className="bottom-nav" aria-label="Main navigation">
        <button type="button" className="nav-item" onClick={() => onNavigate?.('home')}><HomeIcon /><span>Home</span></button>
        <button type="button" className="nav-item" onClick={() => onNavigate?.('browse')}><BrowseIcon /><span>Browse</span></button>
        <button type="button" className="nav-item" onClick={() => onNavigate?.('requests')}><RequestsIcon /><span>My Requests</span></button>
        <button type="button" className="nav-item" onClick={() => onNavigate?.('notifications')}><NotificationsIcon /><span>Notifications</span></button>
        <button type="button" className="nav-item active" aria-current="page"><ProfileNavIcon /><span>Profile</span></button>
      </nav>
    </div>;
}
