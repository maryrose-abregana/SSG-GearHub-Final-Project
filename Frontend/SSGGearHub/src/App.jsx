import { useCallback, useEffect, useState } from 'react';
import { apiRequest, isPreviewMode } from './api';

import Landing from './pages/Landing';
import Login from './pages/student/Login';
import Signup from './pages/student/Signup';
import Home1 from './pages/student/Home1';
import BrowseEquipment from './pages/student/Browse';
import EquipmentDetails from './pages/student/EquipmentDetails';
import MyRequest from './pages/student/MyRequest';
import Notifications from './pages/student/Notifications';
import Profile from './pages/student/Profile';
import NotificationPreferences from './pages/student/NotificationPreferences';

import AdminLogin from './pages/ADMIN/AdminLogin';
import AdminDashboard from './pages/ADMIN/AdminDashboard';
import StaffDashboard from './pages/staff/StaffDashboard';

import './App.css';
import './pages/ADMIN/AdminLogin.css';
import './pages/ADMIN/AdminDashboard.css';
import './pages/ADMIN/RequestManagement.css';
import './pages/ADMIN/RequestDetails.css';
import './pages/ADMIN/ResponsiveCore.css';
import './pages/ADMIN/BorrowingRecords.css';
import './pages/ADMIN/FeedbackManagement.css';
import './pages/ADMIN/EquipmentManagement.css';
import './pages/ADMIN/EquipmentDetails.css';
import './pages/ADMIN/ReturnsConditionCheck.css';
import './pages/ADMIN/PenaltyManagement.css';
import './pages/ADMIN/PenaltyDetails.css';
import './pages/ADMIN/UserManagement.css';
import './pages/ADMIN/Reports.css';
import './pages/ADMIN/Settings.css';
import './pages/ADMIN/PenaltyRules.css';
import './pages/ADMIN/AdminAccount.css';
import './pages/ADMIN/ResponsiveAdminControls.css';
import './pages/ADMIN/AdminControl.css';
import './pages/ADMIN/AuditLog.css';
import './pages/ADMIN/SystemHealth.css';
import './pages/ADMIN/ResponsivePages.css';
import './pages/ADMIN/ResponsiveOverrides.css';

const studentTokenKey = 'gearhub_token';
const studentUserKey = 'gearhub_user';
const adminTokenKey = 'gearhub_admin_token';
const adminUserKey = 'gearhub_admin_user';

const clearStoredSession = (tokenKey, userKey) => {
    window.sessionStorage.removeItem(tokenKey);
    window.sessionStorage.removeItem(userKey);
};

const saveStoredSession = (tokenKey, userKey, session) => {
    window.sessionStorage.setItem(tokenKey, session.token);
    window.sessionStorage.setItem(userKey, JSON.stringify(session.user));
};

function App() {
    const [currentPage, setCurrentPage] = useState('landing');
    const [navigationHistory, setNavigationHistory] = useState([]);
    const [selectedEquipment, setSelectedEquipment] = useState(null);
    const [browseInitialSearchQuery, setBrowseInitialSearchQuery] = useState('');

    // Student/user session
    const [session, setSession] = useState(null);

    // Separate administrator session
    const [adminSession, setAdminSession] = useState(null);

    const [notice, setNotice] = useState('');
    const [isRestoringSession, setIsRestoringSession] = useState(true);

    useEffect(() => {
        let isCurrent = true;

        const restoreSession = async (tokenKey, userKey, allowedRoles, portal) => {
            const token = window.sessionStorage.getItem(tokenKey);
            if (!token) {
                window.sessionStorage.removeItem(userKey);
                return null;
            }

            try {
                const user = await apiRequest('/users/me', { token });
                if (!allowedRoles.includes(user?.role)) {
                    clearStoredSession(tokenKey, userKey);
                    return { invalidRole: true, portal };
                }

                return { session: { token, user }, portal };
            } catch (error) {
                if (error?.status === 401) {
                    clearStoredSession(tokenKey, userKey);
                }
                return { error, portal };
            }
        };

        const restore = async () => {
            try {
                const studentResult = await restoreSession(
                    studentTokenKey,
                    studentUserKey,
                    ['Student'],
                    'student',
                );
                if (!isCurrent) return;

                if (studentResult?.session) {
                    setSession(studentResult.session);
                    setCurrentPage('home');
                    return;
                }
                if (studentResult?.error || studentResult?.invalidRole) {
                    setCurrentPage('login');
                    setNotice(studentResult.invalidRole
                        ? 'The saved session does not belong to the Student portal. Please sign in again.'
                        : studentResult.error?.status === 401
                            ? 'Your saved session expired. Please sign in again.'
                            : 'Your saved session could not be verified. Check your connection and sign in again.');
                    return;
                }

                const adminResult = await restoreSession(
                    adminTokenKey,
                    adminUserKey,
                    ['Admin', 'SSGStaff'],
                    'admin',
                );
                if (!isCurrent) return;

                if (adminResult?.session) {
                    setAdminSession(adminResult.session);
                    setCurrentPage(adminResult.session.user.role === 'Admin' ? 'admin' : 'staff');
                } else if (adminResult?.error || adminResult?.invalidRole) {
                    setCurrentPage('admin-login');
                    setNotice(adminResult.invalidRole
                        ? 'The saved session does not have Admin or SSG Staff access. Please sign in again.'
                        : adminResult.error?.status === 401
                            ? 'Your saved session expired. Please sign in again.'
                            : 'Your saved session could not be verified. Check your connection and sign in again.');
                }
            } finally {
                if (isCurrent) setIsRestoringSession(false);
            }
        };

        restore();
        return () => {
            isCurrent = false;
        };
    }, []);

    useEffect(() => {
        const handleUnauthorized = (event) => {
            if (event.detail?.portal === 'student') {
                clearStoredSession(studentTokenKey, studentUserKey);
                setSession(null);
                setNotice('Your session expired. Please sign in again.');
                setCurrentPage((page) => ['home', 'browse', 'equipment-details', 'requests', 'notifications', 'profile', 'notification-preferences'].includes(page) ? 'login' : page);
            }

            if (event.detail?.portal === 'admin') {
                clearStoredSession(adminTokenKey, adminUserKey);
                setAdminSession(null);
                setNotice('Your session expired. Please sign in again.');
                setCurrentPage((page) => ['admin', 'staff'].includes(page) ? 'admin-login' : page);
            }
        };

        window.addEventListener('gearhub:unauthorized', handleUnauthorized);
        return () => window.removeEventListener('gearhub:unauthorized', handleUnauthorized);
    }, []);

    const handleNavigate = (page, message = '') => {
        if (page === 'back') {
            if (navigationHistory.length === 0) return;

            const previousPage =
                navigationHistory[navigationHistory.length - 1];

            setNavigationHistory((history) => history.slice(0, -1));
            setCurrentPage(previousPage);
            setNotice(message);

            window.scrollTo(0, 0);
            return;
        }

        setNavigationHistory((history) => [...history, currentPage]);
        setCurrentPage(page);
        setNotice(message);

        window.scrollTo(0, 0);
    };

    const handleHomeSearchSubmit = (query) => {
        const normalizedQuery = typeof query === 'string' ? query.trim() : '';
        if (!normalizedQuery) return;

        setBrowseInitialSearchQuery(normalizedQuery);
        setNavigationHistory((history) => [...history, currentPage]);
        setCurrentPage('browse');
        setNotice('');
        window.scrollTo(0, 0);
    };

    const consumeBrowseInitialSearchQuery = useCallback(() => {
        setBrowseInitialSearchQuery('');
    }, []);

    const handleOpenEquipmentDetails = (equipment) => {
        if (!equipment?.equipmentId) return;
        setSelectedEquipment(equipment);
        setNavigationHistory((history) => [...history, currentPage]);
        setCurrentPage('equipment-details');
        setNotice('');
        window.scrollTo(0, 0);
    };

    const handleLogin = (loginResponse) => {
        if (!loginResponse?.token || loginResponse?.user?.role !== 'Student') {
            setSession(null);
            setCurrentPage('login');
            return;
        }

        clearStoredSession(adminTokenKey, adminUserKey);
        saveStoredSession(studentTokenKey, studentUserKey, loginResponse);
        setAdminSession(null);
        setSession(loginResponse);
        setNotice('');
        setNavigationHistory([]);
        setCurrentPage('home');

        window.scrollTo(0, 0);
    };

    const handleLogout = () => {
        clearStoredSession(studentTokenKey, studentUserKey);
        setSession(null);
        setNavigationHistory([]);
        setNotice('');
        setCurrentPage('login');

        window.scrollTo(0, 0);
    };

    const handleAdminLogin = (loginResponse) => {
        const role = loginResponse?.user?.role;
        const isPreviewLogin = loginResponse?.mode === 'preview' && isPreviewMode;
        if ((!isPreviewLogin && (!loginResponse?.token || !['Admin', 'SSGStaff'].includes(role)))
            || (isPreviewLogin && role !== 'Admin')) {
            setAdminSession(null);
            setCurrentPage('admin-login');
            return;
        }

        clearStoredSession(studentTokenKey, studentUserKey);
        setSession(null);
        if (isPreviewLogin) {
            clearStoredSession(adminTokenKey, adminUserKey);
        } else {
            saveStoredSession(adminTokenKey, adminUserKey, loginResponse);
        }
        setAdminSession(loginResponse);
        setNavigationHistory([]);
        setCurrentPage(role === 'Admin' ? 'admin' : 'staff');

        window.scrollTo(0, 0);
    };

    const handleAdminLogout = () => {
        clearStoredSession(adminTokenKey, adminUserKey);
        setAdminSession(null);
        setNavigationHistory([]);
        setCurrentPage('admin-login');

        window.scrollTo(0, 0);
    };

    if (isRestoringSession) {
        return <div className="App" role="status">Verifying saved session...</div>;
    }

    const isStudentPortalPage = Boolean(session)
        && ['home', 'browse', 'equipment-details', 'requests', 'notifications', 'profile', 'notification-preferences'].includes(currentPage);

    return (
        <div
            className={
                currentPage === 'staff' && adminSession?.user?.role === 'SSGStaff'
                    ? 'App staff-app'
                    : isStudentPortalPage
                        ? 'App student-app'
                        : 'App'
            }
        >
            {/* User landing page */}
            {currentPage === 'landing' && (
                <>
                    <Landing onNavigate={handleNavigate} />

                    <button
                        type="button"
                        onClick={() => handleNavigate('admin-login')}
                        style={{
                            display: 'block',
                            margin: '16px auto',
                            padding: '8px 16px',
                            cursor: 'pointer',
                        }}
                    >
                        Admin Portal
                    </button>
                </>
            )}

            {/* User authentication */}
            {currentPage === 'login' && (
                <Login
                    onNavigate={handleNavigate}
                    onSuccess={handleLogin}
                    notice={notice}
                />
            )}

            {currentPage === 'signup' && (
                <Signup onNavigate={handleNavigate} />
            )}

            {/* User pages */}
            {currentPage === 'home' && session && (
                <Home1
                    user={session.user}
                    token={session.token}
                    onLogout={handleLogout}
                    onNavigate={handleNavigate}
                    onSearchSubmit={handleHomeSearchSubmit}
                />
            )}

            {currentPage === 'home' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'browse' && session && (
                <BrowseEquipment
                    onNavigate={handleNavigate}
                    onOpenDetails={handleOpenEquipmentDetails}
                    token={session.token}
                    initialSearchQuery={browseInitialSearchQuery}
                    onInitialSearchConsumed={consumeBrowseInitialSearchQuery}
                />
            )}

            {currentPage === 'browse' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'equipment-details' && session && selectedEquipment && (
                <EquipmentDetails equipment={selectedEquipment} onNavigate={handleNavigate} token={session.token} />
            )}

            {currentPage === 'equipment-details' && session && !selectedEquipment && (
                <EquipmentDetails onNavigate={handleNavigate} token={session.token} />
            )}

            {currentPage === 'requests' && session && (
                <MyRequest onNavigate={handleNavigate} token={session.token} notice={notice} />
            )}

            {currentPage === 'requests' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'notifications' && session && (
                <Notifications onNavigate={handleNavigate} token={session.token} />
            )}

            {currentPage === 'notifications' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'profile' && session && (
                <Profile
                    user={session.user}
                    onNavigate={handleNavigate}
                    onLogout={handleLogout}
                />
            )}

            {currentPage === 'profile' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'notification-preferences' && session && (
                <NotificationPreferences
                    token={session.token}
                    onNavigate={handleNavigate}
                />
            )}

            {currentPage === 'notification-preferences' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {/* Administrator authentication */}
            {currentPage === 'admin-login' && (
                <AdminLogin onLogin={handleAdminLogin} sessionNotice={notice} />
            )}

            {/* Administrator dashboard */}
            {currentPage === 'admin' && adminSession?.user?.role === 'Admin' && (
                <AdminDashboard
                    session={adminSession}
                    onLogout={handleAdminLogout}
                />
            )}

            {/* SSG Staff dashboard */}
            {currentPage === 'staff' && adminSession?.user?.role === 'SSGStaff' && (
                <StaffDashboard token={adminSession.token} onNavigate={handleAdminLogout} />
            )}
        </div>
    );
}

export default App;
