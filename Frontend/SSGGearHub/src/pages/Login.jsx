import React, { useState } from 'react';
import logo from '../assets/logo.png';

const Login = ({ onNavigate }) => {

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        alert('Login submitted! Authentication is not yet connected.');
    };

    const handleForgotPassword = () => {
        alert('Please contact the SSG Office for password assistance.');
    };

    return (
        <div className="phone-screen auth-screen">

            <div className="status-bar">
                <span>8:00</span>
                <span></span>
            </div>

            <div className="auth-content">

                <div className="brand-logo auth-logo">
                    <img
                        src={logo}
                        alt="SSG GearHub Logo"
                        className="gearhub-logo"
                    />
                </div>

                <h2 className="auth-heading">
                    Welcome back!
                </h2>

                <form onSubmit={handleSubmit} className="auth-form">

                    <div className="form-group">
                        <label>
                            Student ID / Email <span>*</span>
                        </label>

                        <div className="input-wrapper">
                            <span className="input-icon">✉</span>

                            <input
                                type="text"
                                name="email"
                                placeholder="Enter your email or student ID"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>
                            Password <span>*</span>
                        </label>

                        <div className="input-wrapper">
                            <span className="input-icon">⬡</span>

                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    <p
                        className="forgot-password"
                        onClick={handleForgotPassword}
                    >
                        Forgot password?
                    </p>

                    <button
                        type="submit"
                        className="primary-button"
                    >
                        Login
                    </button>

                </form>

                <p className="switch-text">
                    Don't have an account?{' '}
                    <span onClick={() => onNavigate('signup')}>
                        Sign up
                    </span>
                </p>

                <button
                    className="back-button"
                    onClick={() => onNavigate('landing')}
                >
                    Back
                </button>

            </div>
        </div>
    );
};

export default Login;
