import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest, getApiErrorMessage } from '../../api';

const emptyPreferences = null;

function readPreferences(data) {
  if (!data || typeof data.notifyRequests !== 'boolean'
    || typeof data.notifyReminders !== 'boolean'
    || typeof data.notifyPenalties !== 'boolean') {
    throw new Error('The server returned incomplete notification preferences. Please try again.');
  }

  return {
    notifyRequests: data.notifyRequests,
    notifyReminders: data.notifyReminders,
    notifyPenalties: data.notifyPenalties,
  };
}

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
);

const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M9 22v-9h6v9" />
  </svg>
);

const BrowseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const RequestsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6M8 13h8M8 17h8" />
  </svg>
);

const NotificationsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const ProfileIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const preferenceItems = [
  {
    key: 'notifyRequests',
    title: 'Request updates',
    description: 'Get updates about your borrowing requests.',
  },
  {
    key: 'notifyReminders',
    title: 'Reminders',
    description: 'Receive reminders about equipment return dates.',
  },
  {
    key: 'notifyPenalties',
    title: 'Penalty updates',
    description: 'Get notified when a penalty is assessed or updated.',
  },
];

export default function NotificationPreferences({ token, onNavigate }) {
  const [savedPreferences, setSavedPreferences] = useState(emptyPreferences);
  const [draftPreferences, setDraftPreferences] = useState(emptyPreferences);
  const [loadState, setLoadState] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const fetchLockRef = useRef(false);
  const saveLockRef = useRef(false);

  const loadPreferences = useCallback(async () => {
    if (!token) {
      setLoadError('You are not signed in. Please log in to manage notification preferences.');
      setLoadState('error');
      return;
    }
    if (fetchLockRef.current) return;

    fetchLockRef.current = true;
    setLoadState('loading');
    setLoadError('');
    try {
      const response = await apiRequest('/notification-preferences/my', { token });
      const preferences = readPreferences(response);
      setSavedPreferences(preferences);
      setDraftPreferences(preferences);
      setLoadState('success');
    } catch (error) {
      setLoadError(getApiErrorMessage(error));
      setLoadState('error');
    } finally {
      fetchLockRef.current = false;
    }
  }, [token]);

  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  const hasChanges = Boolean(savedPreferences && draftPreferences
    && preferenceItems.some(({ key }) => savedPreferences[key] !== draftPreferences[key]));

  const togglePreference = (key) => {
    setDraftPreferences((current) => current
      ? { ...current, [key]: !current[key] }
      : current);
    setSaveError('');
    setSaveSuccess('');
  };

  const cancelChanges = () => {
    if (!savedPreferences) return;
    setDraftPreferences({ ...savedPreferences });
    setSaveError('');
    setSaveSuccess('');
  };

  const savePreferences = async (event) => {
    event.preventDefault();
    if (!token || !draftPreferences || !hasChanges || saveLockRef.current) return;

    saveLockRef.current = true;
    setIsSaving(true);
    setSaveError('');
    setSaveSuccess('');
    try {
      const response = await apiRequest('/notification-preferences/my', {
        method: 'PUT',
        token,
        body: {
          notifyRequests: draftPreferences.notifyRequests,
          notifyReminders: draftPreferences.notifyReminders,
          notifyPenalties: draftPreferences.notifyPenalties,
        },
      });
      const confirmedPreferences = readPreferences(response);
      setSavedPreferences(confirmedPreferences);
      setDraftPreferences(confirmedPreferences);
      setSaveSuccess('Notification preferences saved.');
    } catch (error) {
      setSaveError(getApiErrorMessage(error));
    } finally {
      saveLockRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <div className="mobile-container profile-page notification-preferences-page">
      <header className="status-bar" aria-hidden="true">
        <span className="status-time">8:00</span>
      </header>

      <header className="profile-page-header">
        <button
          type="button"
          className="profile-back-button student-page-back-button"
          aria-label="Back to Profile"
          onClick={() => onNavigate?.('back')}
        >
          <BackIcon />
        </button>
        <h1 className="profile-page-title">Notification Preferences</h1>
      </header>

      <main className="content-area notification-preferences-content">
        <p className="notification-preferences-intro">
          Choose which updates you would like to receive.
        </p>

        {loadState === 'loading' && (
          <p className="notification-preferences-message" role="status">Loading preferences...</p>
        )}

        {loadState === 'error' && (
          <div className="notification-preferences-message" role="alert">
            <p>{loadError}</p>
            {token && (
              <button type="button" className="notification-preferences-secondary" onClick={loadPreferences}>
                Retry
              </button>
            )}
          </div>
        )}

        {loadState === 'success' && draftPreferences && (
          <form onSubmit={savePreferences}>
            <section className="notification-preferences-list" aria-label="Notification settings">
              {preferenceItems.map(({ key, title, description }) => {
                const enabled = draftPreferences[key];
                return (
                  <article className="notification-preference-card" key={key}>
                    <div className="notification-preference-copy">
                      <h2>{title}</h2>
                      <p>{description}</p>
                    </div>
                    <button
                      type="button"
                      className={`notification-preference-toggle${enabled ? ' is-on' : ''}`}
                      role="switch"
                      aria-checked={enabled}
                      aria-label={`${title}: ${enabled ? 'On' : 'Off'}`}
                      disabled={isSaving}
                      onClick={() => togglePreference(key)}
                    >
                      <span className="notification-preference-toggle-knob" />
                    </button>
                    <span className={`notification-preference-state${enabled ? ' is-on' : ''}`}>
                      {enabled ? 'On' : 'Off'}
                    </span>
                  </article>
                );
              })}
            </section>

            {saveError && <p className="notification-preferences-message is-error" role="alert">{saveError}</p>}
            {saveSuccess && <p className="notification-preferences-message is-success" role="status">{saveSuccess}</p>}

            <div className="notification-preferences-actions">
              <button
                type="button"
                className="notification-preferences-secondary"
                disabled={isSaving || !hasChanges}
                onClick={cancelChanges}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="notification-preferences-primary"
                disabled={isSaving || !hasChanges}
              >
                {isSaving ? 'Saving...' : 'Save preferences'}
              </button>
            </div>
          </form>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
        <button type="button" className="nav-item" onClick={() => onNavigate?.('home')}><HomeIcon /><span>Home</span></button>
        <button type="button" className="nav-item" onClick={() => onNavigate?.('browse')}><BrowseIcon /><span>Browse</span></button>
        <button type="button" className="nav-item" onClick={() => onNavigate?.('requests')}><RequestsIcon /><span>My Requests</span></button>
        <button type="button" className="nav-item" onClick={() => onNavigate?.('notifications')}><NotificationsIcon /><span>Notifications</span></button>
        <button type="button" className="nav-item active" aria-current="page"><ProfileIcon /><span>Profile</span></button>
      </nav>
    </div>
  );
}
