import { useState } from 'react';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home1 from './pages/Home1';

import './App.css';

function App() {
    const [currentPage, setCurrentPage] = useState('landing');
    const [session, setSession] = useState(null);
    const [notice, setNotice] = useState('');

    const handleNavigate = (page, message = '') => {
        setCurrentPage(page);
        setNotice(message);
        window.scrollTo(0, 0);
    };

    const handleLogin = (loginResponse) => {
        setSession(loginResponse);
        setNotice('');
        setCurrentPage('home');
        window.scrollTo(0, 0);
    };

    const handleLogout = () => {
        setSession(null);
        handleNavigate('landing');
    };

    return (
        <div className="App">
            {currentPage === 'landing' && <Landing onNavigate={handleNavigate} />}
            {currentPage === 'login' && (
                <Login
                    onNavigate={handleNavigate}
                    onSuccess={handleLogin}
                    notice={notice}
                />
            )}
            {currentPage === 'signup' && <Signup onNavigate={handleNavigate} />}
            {currentPage === 'home' && session && (
                <Home1 user={session.user} onLogout={handleLogout} />
            )}
            {currentPage === 'home' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

        </div>
    );
}

export default App;
