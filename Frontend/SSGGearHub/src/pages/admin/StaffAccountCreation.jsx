import { useState } from 'react';
import { apiRequest } from '../../api';
import './StaffAccountCreation.css';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getCreationError = (error) => {
    if (error?.status === 400) return 'The server rejected the submitted fields. Check the required values and try again.';
    if (error?.status === 401) return 'Your Admin session is no longer authorized. Sign in again and retry.';
    if (error?.status === 403) return 'Only an authenticated Admin can create an SSG Staff account.';
    if (error?.status === 409) return 'This email address is already registered.';
    if (error?.status >= 500) return 'The service could not create the account. Please try again later.';
    if (error instanceof TypeError) return 'Cannot connect to GearHub. Check the API connection and try again.';
    return 'The staff account could not be created. Please try again.';
};

const StaffAccountCreation = ({ token }) => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const submit = async (event) => {
        event.preventDefault();
        if (submitting) return;

        setError('');
        setSuccess('');

        const cleanName = fullName.trim();
        const cleanEmail = email.trim();

        if (!cleanName || !cleanEmail || !password.trim()) {
            setError('Full name, email, and password are required.');
            return;
        }
        if (cleanName.length > 255) {
            setError('Full name must be 255 characters or fewer.');
            return;
        }
        if (cleanEmail.length > 255 || !emailPattern.test(cleanEmail)) {
            setError('Enter a valid email address with no more than 255 characters.');
            return;
        }
        if (password.length < 8 || password.length > 100) {
            setError('Password must be between 8 and 100 characters.');
            return;
        }
        if (!token) {
            setError('An authenticated Admin session is required to create a staff account.');
            return;
        }

        setSubmitting(true);
        try {
            await apiRequest('/users/staff', {
                method: 'POST',
                token,
                body: {
                    fullName: cleanName,
                    email: cleanEmail,
                    password,
                },
            });
            setFullName('');
            setEmail('');
            setPassword('');
            setSuccess('The SSG Staff account was created successfully.');
        } catch (requestError) {
            setError(getCreationError(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="staff-account-creation">
            <div className="admin-page-heading">
                <div>
                    <h1>Create Staff Account</h1>
                    <p>Create an SSG Staff account. This form does not manage existing accounts or permissions.</p>
                </div>
            </div>

            <section className="admin-panel staff-account-card" aria-labelledby="staff-account-form-title">
                <div className="admin-panel-header">
                    <h2 id="staff-account-form-title">New SSG Staff account</h2>
                    <span>Admin access required</span>
                </div>

                <form className="staff-account-form" onSubmit={submit} noValidate>
                    <label className="staff-account-field">
                        <span>Full Name <strong aria-hidden="true">*</strong></span>
                        <input
                            autoComplete="name"
                            disabled={submitting}
                            maxLength={255}
                            onChange={(event) => setFullName(event.target.value)}
                            required
                            value={fullName}
                        />
                    </label>

                    <label className="staff-account-field">
                        <span>Email <strong aria-hidden="true">*</strong></span>
                        <input
                            autoComplete="email"
                            disabled={submitting}
                            maxLength={255}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            type="email"
                            value={email}
                        />
                    </label>

                    <label className="staff-account-field">
                        <span>Password <strong aria-hidden="true">*</strong></span>
                        <input
                            autoComplete="new-password"
                            disabled={submitting}
                            maxLength={100}
                            minLength={8}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                            type="password"
                            value={password}
                        />
                        <small>Use 8 to 100 characters.</small>
                    </label>

                    {error && <p className="staff-account-message is-error" role="alert">{error}</p>}
                    {success && <p className="staff-account-message is-success" role="status">{success}</p>}

                    <div className="staff-account-actions">
                        <button className="request-action-button" disabled={submitting} type="submit">
                            {submitting ? 'Creating account…' : 'Create Staff Account'}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
};

export default StaffAccountCreation;
