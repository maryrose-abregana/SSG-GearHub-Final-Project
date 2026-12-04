
import { useEffect, useState } from 'react';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home1 from './pages/Home1';
import BrowseEquipment from './pages/Browse';
import MyRequest from './pages/MyRequest';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';

import './App.css';

function App() {
    const [currentPage, setCurrentPage] = useState('landing');
    const [navigationHistory, setNavigationHistory] = useState([]);
    const [session, setSession] = useState(null);
    const [notice, setNotice] = useState('');
    const [submittedRequest, setSubmittedRequest] = useState(() => {
        try {
            const storedRequest = window.localStorage.getItem('gearhub-submitted-request');
            return storedRequest ? JSON.parse(storedRequest) : null;
        } catch {
            return null;
        }
    });

    useEffect(() => {
        try {
            if (submittedRequest) {
                window.localStorage.setItem(
                    'gearhub-submitted-request',
                    JSON.stringify(submittedRequest)
                );
            } else {
                window.localStorage.removeItem('gearhub-submitted-request');
            }
        } catch {
            // Frontend walkthrough data remains available in React state if storage is unavailable.
        }
    }, [submittedRequest]);
    

    const handleNavigate = (page, message = '') => {

        // Return to the actual previous page
        if (page === 'back') {
            if (navigationHistory.length === 0) {
                return;
            }

            const previousPage =
                navigationHistory[navigationHistory.length - 1];

            setNavigationHistory((history) => history.slice(0, -1));
            setCurrentPage(previousPage);
            setNotice(message);

            window.scrollTo(0, 0);
            return;
        }

        // Save the current page before navigating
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
        setSubmittedRequest(null);
        setNavigationHistory([]);
        setNotice('');
        setCurrentPage('login');
        window.scrollTo(0, 0);
    };

    return (
        <div className="App">
            {currentPage === 'landing' && (
                <Landing onNavigate={handleNavigate} />
            )}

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
                <BrowseEquipment
                    user={session.user}
                    onNavigate={handleNavigate}
                    onSubmitRequest={setSubmittedRequest}
                />
            )}

            {currentPage === 'browse' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'requests' && session && (
                <MyRequest
                    onNavigate={handleNavigate}
                    submittedRequest={submittedRequest}
                />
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
        </div>
    );
}

export default App;
