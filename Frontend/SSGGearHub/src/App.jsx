import { useState } from 'react';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Home1 from './pages/Home1';
import BrowseEquipment from './pages/Browse';
import MyRequest from './pages/MyRequest';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';

import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

import './App.css';

function App() {
    const [currentPage, setCurrentPage] = useState('landing');
    const [navigationHistory, setNavigationHistory] = useState([]);

    // Student/user session
    const [session, setSession] = useState(null);

    // Separate administrator session
    const [adminSession, setAdminSession] = useState(null);

    const [notice, setNotice] = useState('');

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

    const handleLogin = (loginResponse) => {
        setSession(loginResponse);
        setNotice('');
        setNavigationHistory([]);
        setCurrentPage('home');

        window.scrollTo(0, 0);
    };

    const handleLogout = () => {
        setSession(null);
        setNavigationHistory([]);
        setNotice('');
        setCurrentPage('login');

        window.scrollTo(0, 0);
    };

    const handleAdminLogin = (loginResponse) => {
        setAdminSession(loginResponse);
        setNavigationHistory([]);
        setCurrentPage('admin');

        window.scrollTo(0, 0);
    };

    const handleAdminLogout = () => {
        setAdminSession(null);
        setNavigationHistory([]);
        setCurrentPage('admin-login');

        window.scrollTo(0, 0);
    };

    return (
        <div className="App">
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

            {currentPage === 'forgot-password' && (
                <ForgotPassword onNavigate={handleNavigate} />
            )}

            {currentPage === 'reset-password' && (
                <ResetPassword onNavigate={handleNavigate} />
            )}

            {currentPage === 'admin-forgot-password' && (
                <ForgotPassword onNavigate={handleNavigate} isAdminRecovery />
            )}

            {currentPage === 'admin-reset-password' && (
                <ResetPassword onNavigate={handleNavigate} isAdminRecovery />
            )}

            {/* User pages */}
            {currentPage === 'home' && session && (
                <Home1
                    user={session.user}
                    onLogout={handleLogout}
                    onNavigate={handleNavigate}
                />
            )}

            {currentPage === 'home' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'browse' && session && (
                <BrowseEquipment onNavigate={handleNavigate} />
            )}

            {currentPage === 'browse' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'requests' && session && (
                <MyRequest onNavigate={handleNavigate} />
            )}

            {currentPage === 'requests' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'notifications' && session && (
                <Notifications onNavigate={handleNavigate} />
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

            {/* Administrator authentication */}
            {currentPage === 'admin-login' && (
                <AdminLogin
                    onLogin={handleAdminLogin}
                    onNavigate={handleNavigate}
                />
            )}

            {/* Administrator dashboard */}
            {currentPage === 'admin' && adminSession && (
                <AdminDashboard
                    session={adminSession}
                    onLogout={handleAdminLogout}
                />
            )}
        </div>
    );
}

export default App;