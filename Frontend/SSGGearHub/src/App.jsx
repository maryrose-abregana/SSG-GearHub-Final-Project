import React, { useState } from 'react';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';

import './App.css';

function App() {

    const [currentPage, setCurrentPage] = useState('landing');

    const handleNavigate = (page) => {
        setCurrentPage(page);
        window.scrollTo(0, 0);
    };

    return (
        <div className="App">

            {currentPage === 'landing' && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'login' && (
                <Login onNavigate={handleNavigate} />
            )}

            {currentPage === 'signup' && (
                <Signup onNavigate={handleNavigate} />
            )}

        </div>
    );
}

export default App;
