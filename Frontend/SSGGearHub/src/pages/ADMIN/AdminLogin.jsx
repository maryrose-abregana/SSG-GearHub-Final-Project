import { useState } from 'react';
import logo from '../../assets/logo.png';
import Icon from '../../components/Icon';
import { getApiErrorMessage, isPreviewMode } from '../../api';
import { loginUser } from '../../services/authApi';

const AdminLogin = ({ onLogin, sessionNotice }) => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setNotice('');

        if (!identifier.trim() || !password) {
            setError('Enter your Admin or SSG Staff email and password to continue.');
            return;
        }

        setSubmitting(true);

        try {
            const result = await loginUser(
                { email: identifier.trim(), password },
                ['Admin', 'SSGStaff'],
            );
            onLogin({
                ...result,
                mode: 'api',
                rememberMe,
            });
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    const handlePreviewLogin = async () => {
        if (!isPreviewMode || submitting) return;

        setError('');
        setNotice('');
        setSubmitting(true);
        try {
            await new Promise((resolve) => window.setTimeout(resolve, 300));
            onLogin({
                token: null,
                user: {
                    email: 'preview@gearhub.local',
                    fullName: 'Administrator',
                    role: 'Admin',
                },
                mode: 'preview',
                rememberMe: false,
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="admin-login-screen">
            <section className="admin-login-panel" aria-labelledby="admin-login-title">
                <div className="admin-login-brand">
                    <img className="admin-login-logo" src={logo} alt="SSG GearHub" />
                    <div className="admin-login-brand-copy">
                        <strong>SSG GEARHUB</strong>
                        <span>ADMIN / STAFF PORTAL</span>
                    </div>
                </div>

                <h1 className="admin-login-heading" id="admin-login-title">Login (Admin / SSG Staff)</h1>
                <p className="admin-login-intro">
                    Authorized Admin and SSG Staff accounts only. Sign in to manage SSG GearHub.
                </p>

                {isPreviewMode && (
                    <p className="admin-preview-note" role="status">
                        Preview mode is enabled. Sign in uses real credentials; sample data is available only through the separate preview action.
                    </p>
                )}

                {notice && <p className="admin-form-notice" role="status">{notice}</p>}
                {sessionNotice && <p className="admin-form-notice" role="status">{sessionNotice}</p>}
                {error && <p className="admin-form-error" role="alert">{error}</p>}

                <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
                    <div className="admin-form-field">
                        <label htmlFor="admin-identifier">
                            Admin or SSG Staff email <span className="admin-required">*</span>
                        </label>
                        <div className="admin-input-wrap">
                            <Icon name="email" className="admin-input-icon" />
                            <input
                                id="admin-identifier"
                                type="text"
                                autoComplete="username"
                                placeholder="Enter your Admin or SSG Staff email"
                                value={identifier}
                                onChange={(event) => {
                                    setIdentifier(event.target.value);
                                    setError('');
                                }}
                                aria-required="true"
                                aria-invalid={Boolean(error)}
                            />
                        </div>
                        <p className="admin-form-hint">Use the email registered with GearHub.</p>
                    </div>

                    <div className="admin-form-field">
                        <label htmlFor="admin-password">
                            Password <span className="admin-required">*</span>
                        </label>
                        <div className="admin-input-wrap">
                            <Icon name="lock" className="admin-input-icon" />
                            <input
                                id="admin-password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    setError('');
                                }}
                                aria-required="true"
                                aria-invalid={Boolean(error)}
                            />
                            <button
                                className="admin-password-toggle"
                                type="button"
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                aria-pressed={showPassword}
                            >
                                <Icon name={showPassword ? 'eyeOff' : 'eye'} />
                            </button>
                        </div>
                    </div>

                    <div className="admin-login-options">
                        <label className="admin-remember-option">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(event) => setRememberMe(event.target.checked)}
                            />
                            <span>Remember me</span>
                        </label>
                        <button
                            className="admin-forgot-button"
                            type="button"
                            onClick={() => setNotice('For password assistance, contact the SSG system administrator.')}
                        >
                            Forgot password?
                        </button>
                    </div>

                    <button className="admin-submit-button" type="submit" disabled={submitting}>
                        {submitting ? 'Signing in…' : 'Sign in'}
                    </button>
                </form>

                {isPreviewMode && (
                    <button
                        className="admin-submit-button"
                        type="button"
                        disabled={submitting}
                        onClick={handlePreviewLogin}
                    >
                        Start sample preview
                    </button>
                )}

                <p className="admin-login-footer">
                    SSG GearHub · Admin and SSG Staff access
                </p>
            </section>
        </main>
    );
};

export default AdminLogin;
