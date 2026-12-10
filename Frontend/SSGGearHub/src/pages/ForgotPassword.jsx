import { useState } from 'react';
import logo from '../assets/logo.png';
import {
    getPasswordRecoveryErrorMessage,
    requestPasswordReset,
} from '../services/passwordRecoveryApi';

const ForgotPassword = ({ onNavigate, isAdminRecovery = false }) => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isLoading) {
            return;
        }

        setIsLoading(true);
        setMessage({ text: '', type: '' });

        try {
            await requestPasswordReset({ email: email.trim() });
            setMessage({
                text: 'If an account matches that email, password reset instructions will be sent.',
                type: 'success',
            });
        } catch (error) {
            setMessage({
                text: getPasswordRecoveryErrorMessage(error, 'submit the reset request'),
                type: 'error',
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="recovery-screen">
            <div className="brand-logo recovery-logo">
                <img src={logo} alt="SSG GearHub Logo" className="gearhub-logo" />
            </div>

            <div className="recovery-intro">
                <p className="recovery-eyebrow">
                    {isAdminRecovery ? 'ADMIN ACCOUNT RECOVERY' : 'ACCOUNT RECOVERY'}
                </p>
                <h1 className="recovery-heading">
                    {isAdminRecovery ? 'Forgot your admin password?' : 'Forgot your password?'}
                </h1>
                <p className="recovery-description">
                    {isAdminRecovery
                        ? 'Enter the email address registered to your administrator account.'
                        : 'Enter the email address associated with your GearHub account.'}
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="recovery-form"
                aria-busy={isLoading}
            >
                <div className="form-group">
                    <label htmlFor={isAdminRecovery ? 'admin-recovery-email' : 'recovery-email'}>
                        Email <span>*</span>
                    </label>
                    <input
                        id={isAdminRecovery ? 'admin-recovery-email' : 'recovery-email'}
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />
                </div>

                {message.text && (
                    <p
                        className={message.type === 'success' ? 'form-notice' : 'form-error'}
                        role={message.type === 'success' ? 'status' : 'alert'}
                    >
                        {message.text}
                    </p>
                )}

                <button
                    type="submit"
                    className="primary-button"
                    disabled={isLoading}
                    aria-live="polite"
                >
                    {isLoading ? 'Submitting request...' : 'Continue'}
                </button>
            </form>

            <div className="recovery-links">
                <button
                    type="button"
                    className="text-button"
                    onClick={() => onNavigate(isAdminRecovery
                        ? 'admin-reset-password'
                        : 'reset-password')}
                >
                    Have a reset link? Set a new password
                </button>
                <button
                    type="button"
                    className="recovery-back"
                    onClick={() => onNavigate(isAdminRecovery ? 'admin-login' : 'login')}
                >
                    {isAdminRecovery ? 'Back to admin login' : 'Back to login'}
                </button>
            </div>
        </main>
    );
};

export default ForgotPassword;
