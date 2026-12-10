import React, { useState } from 'react';
import logo from '../../assets/logo.png';
import { loginUser } from '../../services/authApi';

const BackIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
    </svg>
);

const Login = ({ onNavigate, onSuccess, notice }) => {

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isLoading) {
            return;
        }

        setIsLoading(true);
        setMessage({ text: '', type: '' });

        try {
            const data = await loginUser({
                email: formData.email,
                password: formData.password,
            }, ['Student']);

            if (data.user.role !== 'Student') {
                setMessage({
                    text: 'This portal is for Student accounts only.',
                    type: 'error'
                });
                return;
            }

            setMessage({
                text: 'Login successful!',
                type: 'success'
            });

            onSuccess?.(data);
        } catch (error) {
            setMessage({
                text: error?.status === 401
                    ? 'Invalid email or password.'
                    : error?.status === 429
                        ? 'Too many login attempts. Please wait a moment and try again.'
                        : error instanceof TypeError
                            ? 'Unable to connect to the API. Please check your connection and try again.'
                            : error?.message || 'The login service is unavailable. Please try again.',
                type: 'error'
            });
        } finally {
            setIsLoading(false);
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

                <div className="student-login-heading-row">
                    <button
                        type="button"
                        className="student-page-back-button"
                        aria-label="Back to landing page"
                        onClick={() => onNavigate('landing')}
                    >
                        <BackIcon />
                    </button>
                    <h2 className="auth-heading">Welcome back!</h2>
                    <span aria-hidden="true" />
                </div>

                <form onSubmit={handleSubmit} className="auth-form">

                    {notice && (
                        <p className="switch-text" role="status" style={{ marginTop: '0', color: '#bd1e1e' }}>
                            {notice}
                        </p>
                    )}

                    <div className="form-group">
                        <label>
                            Email <span>*</span>
                        </label>

                        <div className="input-wrapper">
                            <span className="input-icon">✉</span>

                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email address"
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

                    {message.text && (
                        <p
                            className="switch-text"
                            role="status"
                            style={{
                                marginTop: '0',
                                marginBottom: '0',
                                color: message.type === 'success' ? '#2e7d32' : '#bd1e1e'
                            }}
                        >
                            {message.text}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={isLoading}
                        style={{ opacity: isLoading ? 0.7 : 1 }}
                    >
                        {isLoading ? 'Logging in...' : 'Login'}
                    </button>

                </form>

                <p className="switch-text">
                    Don't have an account?{' '}
                    <span onClick={() => onNavigate('signup')}>
                        Sign up
                    </span>
                </p>

            </div>
        </div>
    );
};

export default Login;
