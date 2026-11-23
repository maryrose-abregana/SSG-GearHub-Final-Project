import React from 'react';
import logo from '../assets/logo.png';

const Landing = ({ onNavigate }) => {
    return (
        <div className="phone-screen landing-screen">

            <div className="status-bar">
                <span>8:00</span>
                <span></span>
            </div>

            <div className="landing-content">

                <h1>
                    Welcome to
                    <span>GearHub</span>
                </h1>

                <p className="subtitle">
                    Borrow equipment, manage your requests, and
                    track your active loans in one place.
                </p>

                <div className="brand-logo">
                    <img
                        src={logo}
                        alt="SSG GearHub Logo"
                        className="gearhub-logo"
                    />
                </div>

                <h2 className="landing-heading">
                    Equipment borrowing
                    <br />
                    for students
                </h2>

                <p className="subtitle">
                    Browse, request and track equipment after signing in.
                </p>

                <button
                    className="primary-button landing-button"
                    onClick={() => onNavigate('signup')}
                >
                    Get Started
                </button>

                <p className="switch-text">
                    Already have an account?{' '}
                    <span onClick={() => onNavigate('login')}>
                        Login
                    </span>
                </p>

            </div>
        </div>
    );
};

export default Landing;
