import React, { useState } from 'react';
import logo from '../assets/logo.png';

const Login = ({ onNavigate }) => {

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
            const response = await fetch('https://localhost:7009/api/users/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password
                })
            });

            if (response.status === 401) {
                setMessage({
                    text: 'Invalid email or password.',
                    type: 'error'
                });
                return;
            }

            if (response.status === 429) {
                setMessage({
                    text: 'Too many login attempts. Please wait a moment and try again.',
                    type: 'error'
                });
                return;
            }

            if (!response.ok) {
                setMessage({
                    text: 'The login service is unavailable. Please try again.',
                    type: 'error'
                });
                return;
            }

            const data = await response.json();

            if (!data.token) {
                setMessage({
                    text: 'Login succeeded but no access token was received.',
                    type: 'error'
                });
                return;
            }

            sessionStorage.setItem('gearhub_token', data.token);
            sessionStorage.setItem('gearhub_user', JSON.stringify(data.user));

            setMessage({
                text: 'Login successful!',
                type: 'success'
            });
        } catch (error) {
            setMessage({
                text: 'Unable to connect to the API. Please check your connection and try again.',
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

                <h2 className="auth-heading">
                    Welcome back!
                </h2>

                <form onSubmit={handleSubmit} className="auth-form">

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
