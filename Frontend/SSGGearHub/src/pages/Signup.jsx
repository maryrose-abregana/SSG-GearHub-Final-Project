import React, { useState } from 'react';
import logo from '../assets/logo.png';

const Signup = ({ onNavigate }) => {

    const [formData, setFormData] = useState({
        fullName: '',
        studentId: '',
        course: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

        if (formData.password !== formData.confirmPassword) {
            setMessage({
                text: 'Passwords do not match!',
                type: 'error'
            });
            return;
        }

        setIsLoading(true);
        setMessage({ text: '', type: '' });

        try {
            const response = await fetch('https://localhost:7009/api/users/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    studentId: formData.studentId,
                    fullName: formData.fullName,
                    courseSection: formData.course,
                    email: formData.email,
                    password: formData.password
                })
            });

            let data = null;
            try {
                data = await response.json();
            } catch {
                data = null;
            }

            if (response.status === 400) {
                let validationMessage = 'Please check the registration fields and try again.';

                if (data?.errors) {
                    const validationMessages = Object.values(data.errors)
                        .flat()
                        .filter(Boolean);

                    if (validationMessages.length > 0) {
                        validationMessage = validationMessages.join(' ');
                    }
                }

                setMessage({
                    text: validationMessage,
                    type: 'error'
                });
                return;
            }

            if (response.status === 409) {
                setMessage({
                    text: data?.message || 'An account with this email or student ID already exists.',
                    type: 'error'
                });
                return;
            }

            if (response.status === 429) {
                setMessage({
                    text: 'Too many registration attempts. Please wait and try again.',
                    type: 'error'
                });
                return;
            }

            if (response.status === 201) {
                setMessage({
                    text: 'Registration successful! You can now log in.',
                    type: 'success'
                });
                return;
            }

            setMessage({
                text: 'The registration service is unavailable. Please try again.',
                type: 'error'
            });
        } catch {
            setMessage({
                text: 'Unable to connect to the API. Please check your connection and try again.',
                type: 'error'
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="phone-screen signup-screen">

            <div className="status-bar">
                <span>8:00</span>
                <span></span>
            </div>

            <div className="signup-content">

                <div className="brand-logo signup-logo">
                    <img
                        src={logo}
                        alt="SSG GearHub Logo"
                        className="gearhub-logo"
                    />
                </div>

                <h2 className="signup-heading">
                    Create Your Account
                </h2>

                <form onSubmit={handleSubmit} className="signup-form">

                    <div className="form-group">
                        <label>
                            Full Name <span>*</span>
                        </label>

                        <input
                            type="text"
                            name="fullName"
                            placeholder="Enter your full name"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            Student ID <span>*</span>
                        </label>

                        <input
                            type="text"
                            name="studentId"
                            placeholder="Enter your student ID"
                            value={formData.studentId}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            Course / Section <span>*</span>
                        </label>

                        <input
                            type="text"
                            name="course"
                            placeholder="Enter your program and section"
                            value={formData.course}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            Email <span>*</span>
                        </label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            Password <span>*</span>
                        </label>

                        <div className="input-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="Create your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>
                            Confirm Password <span>*</span>
                        </label>

                        <div className="input-wrapper">
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                name="confirmPassword"
                                placeholder="Re-enter your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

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
                        {isLoading ? 'Creating account...' : 'Sign Up'}
                    </button>

                </form>

                <p className="switch-text">
                    Already have an account?{' '}
                    <span onClick={() => onNavigate('login')}>
                        Login
                    </span>
                </p>

            </div>
        </div>
    );
};

export default Signup;
