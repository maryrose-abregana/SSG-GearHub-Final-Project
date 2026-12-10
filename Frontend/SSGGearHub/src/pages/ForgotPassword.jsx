import { useState } from 'react';
import logo from '../assets/logo.png';
import { requestPasswordReset } from '../services/passwordRecoveryApi';

const ForgotPassword = ({ onNavigate }) => {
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
                text: 'Your password reset request was submitted.',
                type: 'success',
            });
        } catch (error) {
            setMessage({
                text: error instanceof Error
                    ? error.message
                    : 'Unable to submit your password reset request.',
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
                <p className="recovery-eyebrow">ACCOUNT RECOVERY</p>
                <h1 className="recovery-heading">Forgot your password?</h1>
                <p className="recovery-description">
                    Enter the email address associated with your GearHub account.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="recovery-form">
                <div className="form-group">
                    <label htmlFor="recovery-email">
                        Email <span>*</span>
                    </label>
                    <input
                        id="recovery-email"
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
                >
                    {isLoading ? 'Submitting request...' : 'Continue'}
                </button>
            </form>

            <div className="recovery-links">
                <button
                    type="button"
                    className="text-button"
                    onClick={() => onNavigate('reset-password')}
                >
                    Have a reset link? Set a new password
                </button>
                <button
                    type="button"
                    className="recovery-back"
                    onClick={() => onNavigate('login')}
                >
                    Back to login
                </button>
            </div>
        </main>
    );
};

export default ForgotPassword;
