import { useState } from 'react';
import logo from '../assets/logo.png';
import {
    getPasswordRecoveryErrorMessage,
    resetPassword,
} from '../services/passwordRecoveryApi';

const ResetPassword = ({
    onNavigate,
    isAdminRecovery = false,
    resetToken = '',
}) => {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isLoading) {
            return;
        }

        if (!newPassword) {
            setMessage({
                text: 'Enter a new password.',
                type: 'error',
            });
            return;
        }

        if (newPassword !== confirmPassword) {
            setMessage({
                text: 'The passwords do not match.',
                type: 'error',
            });
            return;
        }

        setIsLoading(true);
        setMessage({ text: '', type: '' });

        try {
            await resetPassword({ resetToken, newPassword });
            setNewPassword('');
            setConfirmPassword('');
            setMessage({
                text: 'Your password has been reset successfully.',
                type: 'success',
            });
        } catch (error) {
            setMessage({
                text: getPasswordRecoveryErrorMessage(error, 'reset your password'),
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
                    {isAdminRecovery ? 'Create a new admin password' : 'Create a new password'}
                </h1>
                <p className="recovery-description">
                    {isAdminRecovery
                        ? 'Enter and confirm the new password for your administrator account.'
                        : 'Enter and confirm the new password for your GearHub account.'}
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="recovery-form"
                aria-busy={isLoading}
            >
                <div className="form-group">
                    <label htmlFor="new-password">
                        New password <span>*</span>
                    </label>
                    <div className="input-wrapper recovery-input-wrapper">
                        <input
                            id="new-password"
                            type={showNewPassword ? 'text' : 'password'}
                            name="newPassword"
                            autoComplete="new-password"
                            placeholder="Enter a new password"
                            value={newPassword}
                            onChange={(event) => {
                                setNewPassword(event.target.value);
                                setMessage({ text: '', type: '' });
                            }}
                            required
                        />
                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowNewPassword((visible) => !visible)}
                            aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                            aria-pressed={showNewPassword}
                        >
                            {showNewPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="confirm-password">
                        Confirm new password <span>*</span>
                    </label>
                    <div className="input-wrapper recovery-input-wrapper">
                        <input
                            id="confirm-password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            autoComplete="new-password"
                            placeholder="Re-enter the new password"
                            value={confirmPassword}
                            onChange={(event) => {
                                setConfirmPassword(event.target.value);
                                setMessage({ text: '', type: '' });
                            }}
                            required
                        />
                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowConfirmPassword((visible) => !visible)}
                            aria-label={showConfirmPassword
                                ? 'Hide password confirmation'
                                : 'Show password confirmation'}
                            aria-pressed={showConfirmPassword}
                        >
                            {showConfirmPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                {message.text && (
                    <p
                        className={message.type === 'success' ? 'form-notice' : 'form-error'}
                        role={message.type === 'success' ? 'status' : 'alert'}
                    >
                        {message.text}
                    </p>
                )}

                {message.type === 'success' ? (
                    <button
                        type="button"
                        className="primary-button"
                        onClick={() => onNavigate(isAdminRecovery ? 'admin-login' : 'login')}
                    >
                        {isAdminRecovery ? 'Back to admin login' : 'Back to login'}
                    </button>
                ) : (
                    <button
                        type="submit"
                        className="primary-button"
                        disabled={isLoading}
                        aria-live="polite"
                    >
                        {isLoading ? 'Updating password...' : 'Reset password'}
                    </button>
                )}
            </form>

            <div className="recovery-links">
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

export default ResetPassword;
