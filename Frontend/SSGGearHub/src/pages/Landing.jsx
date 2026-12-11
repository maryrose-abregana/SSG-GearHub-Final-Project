import logo from '../assets/logo.png';
import StudentStatusBar from './student/StudentStatusBar';
import './Landing.css';

const Landing = ({ onNavigate }) => (
    <div className="landing-page">
        <StudentStatusBar />
        <header className="landing-topbar">
            <div className="landing-wordmark" aria-label="SSG GearHub">
                <span className="landing-wordmark-mark">SSG</span>
                <span>GearHub</span>
            </div>
        </header>

        <main className="landing-main">
            <section className="landing-copy">
                <div className="landing-intro">
                    <p className="landing-eyebrow">SSG Equipment Borrowing System</p>
                    <h1>Welcome to <span>GearHub</span></h1>
                    <p className="landing-lead">
                        Borrow the equipment you need, with a clearer way to manage every request.
                    </p>
                    <p className="landing-description">
                        Browse available equipment, submit a borrowing request, and keep track of its status from one place.
                    </p>
                </div>

                <section className="landing-details">
                    <h2>Equipment borrowing for students</h2>
                    <p className="landing-details-description">Browse, request and track equipment after signing in.</p>
                    <div className="landing-actions">
                    <button
                        type="button"
                        className="landing-button"
                        onClick={() => onNavigate('signup')}
                    >
                        Get Started
                        <span aria-hidden="true">→</span>
                    </button>
                    <p className="landing-login-prompt">
                        Already have an account?{' '}
                        <button type="button" onClick={() => onNavigate('login')}>Log in</button>
                    </p>
                    </div>

                    <div className="landing-benefits" aria-label="GearHub features">
                    <div><span aria-hidden="true">01</span><p>Browse equipment</p></div>
                    <div><span aria-hidden="true">02</span><p>Submit requests</p></div>
                    <div><span aria-hidden="true">03</span><p>Track your loans</p></div>
                    </div>
                </section>
            </section>

            <section className="landing-visual" aria-label="SSG GearHub equipment borrowing">
                <div className="landing-logo-card">
                    <img src={logo} alt="SSG GearHub — Borrow. Use. Return. Respect." />
                </div>
                <p className="landing-visual-caption">Borrow. Use. Return. Respect.</p>
            </section>
        </main>

        <footer className="landing-footer">
            <span>SSG GearHub</span>
            <span>Equipment borrowing, made straightforward.</span>
        </footer>
    </div>
);

export default Landing;
