import logo from '../assets/logo.png';
import './AdminLanding.css';

export default function AdminLanding({ onNavigate }) {
  return (
    <div className="admin-portal-landing">
      <header className="admin-portal-header">
        <div className="admin-portal-wordmark" aria-label="SSG GearHub">
          <span>SSG</span> GearHub
        </div>
      </header>

      <main className="admin-portal-main">
        <section className="admin-portal-copy">
          <p className="admin-portal-eyebrow">Administration Portal</p>
          <h1>SSG GearHub <span>Administration</span></h1>
          <p className="admin-portal-lead">
            Equipment borrowing and management, coordinated in one place.
          </p>
          <p className="admin-portal-description">
            Sign in to manage borrowing operations and access the tools available to your account.
          </p>
          <button
            type="button"
            className="admin-portal-login-button"
            onClick={() => onNavigate('admin-login')}
          >
            Admin Login
            <span aria-hidden="true">→</span>
          </button>
          <p className="admin-portal-access-note">Authorized Admin and SSG Staff accounts use the existing sign-in.</p>
        </section>

        <section className="admin-portal-visual" aria-label="SSG GearHub system identity">
          <div className="admin-portal-logo-card">
            <img src={logo} alt="SSG GearHub — Borrow. Use. Return. Respect." />
          </div>
          <div className="admin-portal-caption">
            <span className="admin-portal-caption-mark" aria-hidden="true">GH</span>
            <div>
              <strong>GearHub Operations</strong>
              <span>Equipment borrowing management</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="admin-portal-footer">
        <span>SSG GearHub</span>
        <span>Administration Portal</span>
      </footer>
    </div>
  );
}
