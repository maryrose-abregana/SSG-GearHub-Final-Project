import { useCallback, useEffect, useState } from 'react';
import Login from './pages/Login';
import Staff from './pages/Staff';

import './App.css';

const SESSION_KEY = 'ssgGearHubSession';

const readJsonResponse = async (response, operation) => {
    const body = await response.text();
    if (!body.trim()) {
        throw new Error(`The authentication service returned an empty response (HTTP ${response.status}) while trying to ${operation}.`);
    }

    try {
        return JSON.parse(body);
    } catch {
        throw new Error(`The authentication service returned a non-JSON response (HTTP ${response.status}) while trying to ${operation}.`);
    }
};

const isStoredSessionValid = (session) => (
    typeof session?.token === 'string'
    && session.token.length > 0
    && Number.isFinite(Date.parse(session.expiresAt))
    && Date.parse(session.expiresAt) > Date.now()
);

const readSession = () => {
    const storedSession = window.sessionStorage.getItem(SESSION_KEY);
    if (!storedSession) return null;

    let session;
    try {
        session = JSON.parse(storedSession);
    } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        window.sessionStorage.removeItem(SESSION_KEY);
        return null;
    }

    if (!isStoredSessionValid(session)) {
        window.sessionStorage.removeItem(SESSION_KEY);
        return null;
    }

    return session;
};

const isStaffPath = () => window.location.pathname.replace(/\/+$/, '') === '/staff';

function App() {
    const [session, setSession] = useState(readSession);
    const [hasVerifiedSession, setHasVerifiedSession] = useState(false);
    const [currentPage, setCurrentPage] = useState(() => isStaffPath() && session ? 'staff' : 'login');
    const [loginMessage, setLoginMessage] = useState('');

    const handleNavigate = useCallback((page) => {
        if (page === 'logout' || page === 'switch-account') {
            window.sessionStorage.removeItem(SESSION_KEY);
            setSession(null);
            setHasVerifiedSession(false);
            setLoginMessage(page === 'logout'
                ? 'You have been logged out.'
                : 'Sign in with another authorized account.');
            window.history.pushState({}, '', '/');
            setCurrentPage('login');
            window.scrollTo(0, 0);
            return;
        }

        if (page === 'staff' && (!session || !hasVerifiedSession)) {
            window.history.replaceState({}, '', '/');
            setCurrentPage('login');
            return;
        }

        const nextPage = page === 'staff' ? 'staff' : 'login';
        window.history.pushState({}, '', nextPage === 'staff' ? '/staff' : '/');
        setCurrentPage(nextPage);
        window.scrollTo(0, 0);
    }, [session, hasVerifiedSession]);

    const handleSignIn = async (credentials) => {
        const response = await fetch('/api/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials),
        });
        const result = await readJsonResponse(response, 'sign in');

        if (!response.ok) {
            throw new Error(result.message || 'Unable to sign in. Check your credentials and try again.');
        }

        if (!result.token || !result.user || !result.expiresAt) {
            throw new Error('The authentication service returned an incomplete session.');
        }

        if (result.user.role !== 'Staff') {
            throw new Error('This account is not authorized to access the SSG Staff workspace.');
        }

        const authenticatedSession = {
            token: result.token,
            expiresAt: result.expiresAt,
            user: result.user,
        };
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(authenticatedSession));
        setSession(authenticatedSession);
        setHasVerifiedSession(true);
        setLoginMessage('');
        window.history.pushState({}, '', '/staff');
        setCurrentPage('staff');
        window.scrollTo(0, 0);
    };

    useEffect(() => {
        let cancelled = false;

        const verifyStoredSession = async () => {
            if (!session) {
                setHasVerifiedSession(false);
                if (isStaffPath()) window.history.replaceState({}, '', '/');
                setCurrentPage('login');
                return;
            }

            if (hasVerifiedSession) return;

            try {
                const response = await fetch('/api/auth/session', {
                    headers: { Authorization: `Bearer ${session.token}` },
                });
                const result = await readJsonResponse(response, 'verify your session');

                if (!response.ok || result.role !== 'Staff') {
                    throw new Error(result.message || 'Your session is no longer authorized. Sign in again.');
                }

                if (cancelled) return;
                setHasVerifiedSession(true);
                if (isStaffPath()) setCurrentPage('staff');
            } catch (error) {
                if (cancelled) return;
                window.sessionStorage.removeItem(SESSION_KEY);
                setSession(null);
                setHasVerifiedSession(false);
                setLoginMessage(error instanceof TypeError
                    ? 'Unable to verify your session. Sign in again when the authentication service is available.'
                    : error instanceof Error
                        ? error.message
                        : 'Unable to verify your session. Sign in again.');
                window.history.replaceState({}, '', '/');
                setCurrentPage('login');
            }
        };

        verifyStoredSession();
        return () => {
            cancelled = true;
        };
    }, [session, hasVerifiedSession]);

    useEffect(() => {
        const syncPage = () => {
            if (!isStaffPath()) {
                setCurrentPage('login');
                return;
            }
            if (!isStoredSessionValid(session)) {
                window.history.replaceState({}, '', '/');
                setCurrentPage('login');
                return;
            }
            setCurrentPage('staff');
        };

        window.addEventListener('popstate', syncPage);
        return () => window.removeEventListener('popstate', syncPage);
    }, [session]);

    useEffect(() => {
        if (!session) return undefined;
        const remainingTime = Date.parse(session.expiresAt) - Date.now();
        const timer = window.setTimeout(() => {
            window.sessionStorage.removeItem(SESSION_KEY);
            setSession(null);
            setHasVerifiedSession(false);
            setLoginMessage('Your session expired. Sign in again.');
            window.history.replaceState({}, '', '/');
            setCurrentPage('login');
        }, Math.max(remainingTime, 0));

        return () => window.clearTimeout(timer);
    }, [session]);

    const canRenderStaff = currentPage === 'staff' && hasVerifiedSession;

    return (
        <div className={`App ${canRenderStaff ? 'staff-app' : 'auth-app'}`}>
            {canRenderStaff
                ? <Staff onNavigate={handleNavigate} />
                : currentPage === 'staff'
                    ? <div className="auth-session-check" role="status">Verifying your session…</div>
                    : <Login onSignIn={handleSignIn} message={loginMessage} />}
        </div>
    );
}

export default App;
