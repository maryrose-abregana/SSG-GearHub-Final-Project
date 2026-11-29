
import React, { useState } from 'react';
import logo from '../assets/logo.png';
import { loginUser } from '../services/authApi';

const Login = ({ onNavigate, onSuccess, notice }) => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            // Send login information to the backend
            const result = await loginUser({
                email: formData.email.trim(),
                password: formData.password
            });

            // Save the login response in App.jsx
            onSuccess(result);

        } catch (err) {
            setError(err.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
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

                {notice && <p>{notice}</p>}

                {error && (
                    <p className="error-message" role="alert">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="auth-form">

                    <div className="form-group">
                        <label htmlFor="login-email">
                            Email <span>*</span>
                        </label>

                        <div className="input-wrapper">
                            <span className="input-icon">✉</span>

                            <input
                                id="login-email"
                                type="email"
                                name="email"
                                placeholder="Enter your registered email"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="login-password">
                            Password <span>*</span>
                        </label>

                        <div className="input-wrapper">
                            <span className="input-icon">⬡</span>

                            <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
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
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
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
