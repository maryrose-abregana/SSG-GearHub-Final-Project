import { useState } from 'react';
import logo from '../../assets/logo.png';
import Icon from '../../components/Icon';
import { apiRequest, getApiErrorMessage, isPreviewMode } from '../../api';

const AdminLogin = ({ onLogin }) => {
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
            setError('Enter your admin email or ID and password to continue.');
            return;
        }

        setSubmitting(true);

        try {
            if (isPreviewMode) {
                await new Promise((resolve) => window.setTimeout(resolve, 300));
                onLogin({
                    token: null,
                    user: {
                        email: identifier.trim(),
                        fullName: 'Administrator',
                        role: 'Admin',
                    },
                    mode: 'preview',
                    rememberMe,
                });
                return;
            }

            const result = await apiRequest('/users/login', {
                method: 'POST',
                body: { email: identifier.trim(), password },
            });

            if (!result?.token || !result?.user) {
                throw new Error('The server returned an invalid login response.');
            }

            if (String(result.user.role || '').toLowerCase() !== 'admin') {
                throw new Error('This account does not have administrator access.');
            }

            onLogin({ ...result, mode: 'api', rememberMe });
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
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
                        <span>ADMIN PORTAL</span>
                    </div>
                </div>

                <h1 className="admin-login-heading" id="admin-login-title">Login (Admin)</h1>
                <p className="admin-login-intro">
                    Authorized administrators only. Sign in to manage SSG GearHub.
                </p>

                {isPreviewMode && (
                    <p className="admin-preview-note" role="status">
                        Preview mode: enter any non-empty admin email or ID and password. No account is verified or saved.
                    </p>
                )}

                {notice && <p className="admin-form-notice" role="status">{notice}</p>}
                {error && <p className="admin-form-error" role="alert">{error}</p>}

                <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
                    <div className="admin-form-field">
                        <label htmlFor="admin-identifier">
                            Admin email or ID <span className="admin-required">*</span>
                        </label>
                        <div className="admin-input-wrap">
                            <Icon name="email" className="admin-input-icon" />
                            <input
                                id="admin-identifier"
                                type="text"
                                autoComplete="username"
                                placeholder="Enter your admin email or ID"
                                value={identifier}
                                onChange={(event) => {
                                    setIdentifier(event.target.value);
                                    setError('');
                                }}
                                aria-required="true"
                                aria-invalid={Boolean(error)}
                            />
                        </div>
                        {!isPreviewMode && (
                            <p className="admin-form-hint">Use the administrator email registered with GearHub.</p>
                        )}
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

                <p className="admin-login-footer">
                    SSG GearHub · Administrator access
                </p>
            </section>
        </main>
    );
};

export default AdminLogin;
