import { useState } from 'react';
import logo from '../assets/logo.png';

const Login = ({ onSignIn, message }) => {

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);
        try {
            await onSignIn({
                email: formData.email.trim(),
                password: formData.password,
            });
        } catch (signInError) {
            setError(signInError instanceof TypeError
                ? 'Unable to reach the authentication service. Try again when the API is available.'
                : signInError instanceof Error
                    ? signInError.message
                    : 'Unable to sign in. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleForgotPassword = () => {
        alert('Please contact the SSG Office for password assistance.');
    };

    return (
        <div className="phone-screen auth-screen">
            <div className="auth-content">
                <div className="auth-brand">
                    <img
                        src={logo}
                        alt="SSG GearHub Logo"
                        className="gearhub-logo"
                    />
                    <div className="auth-brand-copy">
                        <strong>SSG GEARHUB</strong>
                        <span>STAFF PORTAL</span>
                    </div>
                </div>

                <h1 className="auth-heading">Login (Staff)</h1>
                <p className="auth-description">Authorized SSG Staff only. Sign in to manage SSG GearHub.</p>
                <div className="auth-preview-note" role="note">
                    Sign in using an authorized SSG Staff account.
                </div>
                {message && <p className="auth-login-message" role="status">{message}</p>}
                {error && <p className="auth-login-error" role="alert">{error}</p>}

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="staff-email">
                            Staff email <span>*</span>
                        </label>
                        <div className="input-wrapper">
                            <span className="input-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="5" width="18" height="14" rx="2" />
                                    <path d="m3 7 9 6 9-6" />
                                </svg>
                            </span>
                            <input
                                id="staff-email"
                                type="email"
                                name="email"
                                placeholder="Enter your staff email"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="username"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="staff-password">
                            Password <span>*</span>
                        </label>
                        <div className="input-wrapper">
                            <span className="input-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="5" y="10" width="14" height="10" rx="2" />
                                    <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" />
                                </svg>
                            </span>
                            <input
                                id="staff-password"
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
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5Z" />
                                    <circle cx="12" cy="12" r="2.5" />
                                    {showPassword && <path d="m4 4 16 16" />}
                                </svg>
                            </button>
                        </div>
                    </div>

                    <div className="login-options">
                        <label className="remember-option">
                            <input type="checkbox" name="rememberMe" />
                            <span>Remember me</span>
                        </label>
                        <button type="button" className="forgot-password" onClick={handleForgotPassword}>Forgot password?</button>
                    </div>
                    <button type="submit" className="primary-button" disabled={isSubmitting}>
                        {isSubmitting ? 'Signing in…' : 'Sign in'}
                    </button>
                </form>

                <p className="auth-footer">SSG GearHub <span>·</span> Staff access</p>
            </div>
        </div>
    );
};

export default Login;
