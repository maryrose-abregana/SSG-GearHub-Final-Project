
import { useEffect, useState } from 'react';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home1 from './pages/Home1';
import BrowseEquipment from './pages/Browse';
import MyRequest from './pages/MyRequest';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';

import './App.css';

const getUserStorageId = (user) =>
    user?.id || user?.studentId || user?.email || user?.fullName?.trim() || null;

const requestBelongsToUser = (request, user) => {
    const requestOwners = [
        request.requesterUserId,
        request.requesterStudentId,
        request.requesterEmail,
        request.requesterName,
    ].filter(Boolean).map(String);
    const userIds = [
        user?.id,
        user?.studentId,
        user?.email,
        user?.fullName?.trim(),
    ].filter(Boolean).map(String);

    return requestOwners.some((owner) => userIds.includes(owner));
};

const loadStoredRequest = (user) => {
    const userStorageId = getUserStorageId(user);
    if (!userStorageId) return null;

    try {
        const storageKey = `gearhub-submitted-request:${encodeURIComponent(userStorageId)}`;
        let storedRequest = window.localStorage.getItem(storageKey);

        if (!storedRequest) {
            const legacyRequest = window.localStorage.getItem('gearhub-submitted-request');
            if (legacyRequest) {
                const parsedLegacyRequest = JSON.parse(legacyRequest);
                if (requestBelongsToUser(parsedLegacyRequest, user)) {
                    storedRequest = legacyRequest;
                    window.localStorage.setItem(storageKey, legacyRequest);
                    window.localStorage.removeItem('gearhub-submitted-request');
                }
            }
        }

        if (!storedRequest) return null;
        const request = JSON.parse(storedRequest);
        if (!requestBelongsToUser(request, user)) {
            return null;
        }

        return {
            ...request,
            status: request.status || 'Pending Review',
        };
    } catch {
        return null;
    }
};

function App() {
    const [currentPage, setCurrentPage] = useState('landing');
    const [navigationHistory, setNavigationHistory] = useState([]);
    const [session, setSession] = useState(null);
    const [notice, setNotice] = useState('');
    const [submittedRequest, setSubmittedRequest] = useState(null);
    const [requestInitialFilter, setRequestInitialFilter] = useState('Pending');

    useEffect(() => {
        if (
            !submittedRequest ||
            submittedRequest.status !== 'Pending Review' ||
            !submittedRequest.submittedAt ||
            !submittedRequest.approvalCountdownStartedAt
        ) {
            return undefined;
        }

        const submissionTime = new Date(submittedRequest.submittedAt).getTime();
        if (Number.isNaN(submissionTime)) return undefined;

        const remainingTime = Math.max(0, submissionTime + 20000 - Date.now());
        const approvalTimer = window.setTimeout(() => {
            const approvedAt = new Date().toISOString();
            setSubmittedRequest((currentRequest) => {
                if (
                    !currentRequest ||
                    currentRequest.id !== submittedRequest.id ||
                    currentRequest.status !== 'Pending Review'
                ) {
                    return currentRequest;
                }

                return {
                    ...currentRequest,
                    status: 'Approved',
                    approvedAt,
                };
            });
        }, remainingTime);

        return () => window.clearTimeout(approvalTimer);
    }, [submittedRequest]);

    useEffect(() => {
        if (
            !submittedRequest ||
            submittedRequest.status !== 'Awaiting Release' ||
            !submittedRequest.handoverStartedAt
        ) {
            return undefined;
        }

        const handoverStartedAt = new Date(submittedRequest.handoverStartedAt).getTime();
        if (Number.isNaN(handoverStartedAt)) return undefined;

        const scheduledHandoverAt = handoverStartedAt + 20000;
        const remainingTime = Math.max(0, scheduledHandoverAt - Date.now());
        const handoverTimer = window.setTimeout(() => {
            const handedOverAt = new Date(scheduledHandoverAt).toISOString();
            setSubmittedRequest((currentRequest) => {
                if (
                    !currentRequest ||
                    currentRequest.id !== submittedRequest.id ||
                    currentRequest.status !== 'Awaiting Release' ||
                    currentRequest.handoverStartedAt !== submittedRequest.handoverStartedAt
                ) {
                    return currentRequest;
                }

                return {
                    ...currentRequest,
                    status: 'Return Pending',
                    activeBorrowingAt: handedOverAt,
                    handedOverAt,
                    returnPendingAt: handedOverAt,
                };
            });
        }, remainingTime);

        return () => window.clearTimeout(handoverTimer);
    }, [submittedRequest]);

    useEffect(() => {
        if (
            !submittedRequest ||
            submittedRequest.status !== 'Awaiting Physical Return' ||
            !submittedRequest.returnCompletionDeadline
        ) {
            return undefined;
        }

        const completionDeadline = new Date(
            submittedRequest.returnCompletionDeadline
        ).getTime();
        if (Number.isNaN(completionDeadline)) return undefined;

        const returnTimer = window.setTimeout(() => {
            const completedAt = new Date(completionDeadline).toISOString();
            setSubmittedRequest((currentRequest) => {
                if (
                    !currentRequest ||
                    currentRequest.id !== submittedRequest.id ||
                    currentRequest.status !== 'Awaiting Physical Return' ||
                    currentRequest.returnCompletionDeadline !== submittedRequest.returnCompletionDeadline
                ) {
                    return currentRequest;
                }

                return {
                    ...currentRequest,
                    status: 'Completed',
                    returnCompletedAt: completedAt,
                };
            });
        }, Math.max(0, completionDeadline - Date.now()));

        return () => window.clearTimeout(returnTimer);
    }, [submittedRequest]);

    useEffect(() => {
        const userStorageId = getUserStorageId(session?.user);
        if (!userStorageId) return;

        try {
            const storageKey = `gearhub-submitted-request:${encodeURIComponent(userStorageId)}`;
            if (submittedRequest) {
                window.localStorage.setItem(
                    storageKey,
                    JSON.stringify(submittedRequest)
                );
            } else {
                window.localStorage.removeItem(storageKey);
            }
        } catch {
            // Frontend walkthrough data remains available in React state if storage is unavailable.
        }
    }, [session, submittedRequest]);
    

    const handleNavigate = (page, message = '', options = {}) => {
        if (page === 'requests') {
            setRequestInitialFilter(options.requestFilter || 'Pending');
        }

        // Return to the actual previous page
        if (page === 'back') {
            if (navigationHistory.length === 0) {
                return;
            }

            const previousPage =
                navigationHistory[navigationHistory.length - 1];

            setNavigationHistory((history) => history.slice(0, -1));
            setCurrentPage(previousPage);
            setNotice(message);

            window.scrollTo(0, 0);
            return;
        }

        // Save the current page before navigating
        setNavigationHistory((history) => [...history, currentPage]);

        setCurrentPage(page);
        setNotice(message);

        window.scrollTo(0, 0);
    };

    const handleRequestTabNavigate = (filter = 'Pending') =>
        handleNavigate('requests', '', { requestFilter: filter });

    const handleUpdateUser = (updatedUser) => {
        setSession((currentSession) => {
            if (!currentSession) return currentSession;

            return {
                ...currentSession,
                user: {
                    ...currentSession.user,
                    ...updatedUser,
                },
            };
        });
    };

    const handleLogin = (loginResponse) => {
        setSession(loginResponse);
        setSubmittedRequest(loadStoredRequest(loginResponse.user));
        setRequestInitialFilter('Pending');
        setNotice('');
        setNavigationHistory([]);
        setCurrentPage('home');
        window.scrollTo(0, 0);
    };

    const handleLogout = () => {
        setSession(null);
        setSubmittedRequest(null);
        setRequestInitialFilter('Pending');
        setNavigationHistory([]);
        setNotice('');
        setCurrentPage('login');
        window.scrollTo(0, 0);
    };

    return (
        <div className="App">
            {currentPage === 'landing' && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'login' && (
                <Login
                    onNavigate={handleNavigate}
                    onSuccess={handleLogin}
                    notice={notice}
                />
            )}

            {currentPage === 'signup' && (
                <Signup onNavigate={handleNavigate} />
            )}

            {currentPage === 'home' && session && (
                <Home1
                    user={session.user}
                    onLogout={handleLogout}
                    onNavigate={handleNavigate}
                    onNavigateToRequests={handleRequestTabNavigate}
                    submittedRequest={submittedRequest}
                />
            )}

            {currentPage === 'home' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'browse' && session && (
                <BrowseEquipment
                    user={session.user}
                    onNavigate={handleNavigate}
                    onNavigateToRequests={handleRequestTabNavigate}
                    onSubmitRequest={setSubmittedRequest}
                    submittedRequest={submittedRequest}
                />
            )}

            {currentPage === 'browse' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'requests' && session && (
                <MyRequest
                    onNavigate={handleNavigate}
                    initialFilter={requestInitialFilter}
                    submittedRequest={submittedRequest}
                    onUpdateSubmittedRequest={(updatedRequest) => {
                        setSubmittedRequest((currentRequest) =>
                            currentRequest?.id === updatedRequest.id
                                ? updatedRequest
                                : currentRequest
                        );
                    }}
                />
            )}

            {currentPage === 'requests' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'notifications' && session && (
                <Notifications
                    onNavigate={handleNavigate}
                    submittedRequest={submittedRequest}
                />
            )}

            {currentPage === 'notifications' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

            {currentPage === 'profile' && session && (
                <Profile
                    user={session.user}
                    onNavigate={handleNavigate}
                    onLogout={handleLogout}
                    onUpdateUser={handleUpdateUser}
                />
            )}

            {currentPage === 'profile' && !session && (
                <Landing onNavigate={handleNavigate} />
            )}

        </div>
    );
}

export default App;
