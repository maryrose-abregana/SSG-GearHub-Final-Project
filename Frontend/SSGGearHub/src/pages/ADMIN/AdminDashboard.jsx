import { useEffect, useMemo, useState } from 'react';
import logo from '../../assets/logo.png';
import Icon from '../../components/Icon';
import { apiRequest, getApiErrorMessage, isPreviewMode } from '../../api';
import { adminPreviewData } from '../../adminPreviewData';
import RequestDetails from './RequestDetails';
import RequestManagement from './RequestManagement';
import BorrowingRecords from './BorrowingRecords';
import EquipmentManagement from './EquipmentManagement';
import EquipmentDetails from './EquipmentDetails';
import ReturnsConditionCheck from './ReturnsConditionCheck';
import FeedbackManagement from './FeedbackManagement';
import PenaltyManagement from './PenaltyManagement';
import PenaltyDetails from './PenaltyDetails';
import UserManagement from './UserManagement';
import Reports from './Reports';
import Settings from './Settings';
import PenaltyRules from './PenaltyRules';
import AdminAccount from './AdminAccount';
import StaffManagement from './StaffManagement';
import AuditLog from './AuditLog';
import SystemHealth from './SystemHealth';
import { getRequestStudentName, statusClassName } from '../../requestHelpers';

const navigationItems = [
    { label: 'Dashboard', icon: 'dashboard', page: 'dashboard' },
    { label: 'Request Management', icon: 'requests', page: 'requests' },
    { label: 'Borrowing Records / Equipment Release', icon: 'records', page: 'borrowing-records' },
    { label: 'Equipment Management', icon: 'equipment', page: 'equipment' },
    { label: 'Returns & Condition Check', icon: 'return', page: 'returns' },
    { label: 'Penalty Management', icon: 'penalty', page: 'penalties' },
    { label: 'Feedback Management', icon: 'feedback', page: 'feedback' },
    { label: 'User Management', icon: 'users', page: 'users' },
    { label: 'Reports', icon: 'reports', page: 'reports' },
    { label: 'Settings', icon: 'settings', page: 'settings' },
    { label: 'Staff Accounts', icon: 'users', page: 'staff' },
    { label: 'Audit Log', icon: 'records', page: 'audit' },
    { label: 'System Health', icon: 'settings', page: 'health' },
];
const emptyList = [];
const defaultNotificationPreferences = {
    requestUpdates: true,
    releaseInstructions: true,
    returnConfirmation: true,
    assessedPenalties: true,
};
const defaultPenaltyPolicy = {
    reference: '',
    effectiveDate: '',
    approver: '',
    amountBasis: '',
};

const formatDate = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date);
};

const AdminDashboard = ({ session, onLogout }) => {
    const [dashboardData, setDashboardData] = useState(isPreviewMode ? adminPreviewData : null);
    const [loading, setLoading] = useState(!isPreviewMode);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [selectedRequestId, setSelectedRequestId] = useState('');
    const [selectedEquipmentId, setSelectedEquipmentId] = useState('');
    const [selectedPenaltyId, setSelectedPenaltyId] = useState('');
    const [profileName, setProfileName] = useState(session.user?.fullName || 'SSG Administrator');
    const [notificationPreferences, setNotificationPreferences] = useState(defaultNotificationPreferences);
    const [penaltyPolicy, setPenaltyPolicy] = useState(defaultPenaltyPolicy);

    useEffect(() => {
        if (isPreviewMode) return undefined;

        let isCurrent = true;

        Promise.all([
            apiRequest('/borrowing-requests/admin/all', { token: session.token }),
            apiRequest('/equipment'),
            apiRequest('/penalties', { token: session.token }),
            apiRequest('/feedback', { token: session.token }),
        ])
            .then(([requests, equipment, penalties, feedback]) => {
                if (!isCurrent) return;
                setDashboardData({ requests, equipment, penalties, feedback });
            })
            .catch((requestError) => {
                if (isCurrent) setError(getApiErrorMessage(requestError));
            })
            .finally(() => {
                if (isCurrent) setLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, [session.token, reloadKey]);

    const requests = dashboardData?.requests || emptyList;
    const equipment = dashboardData?.equipment || emptyList;
    const penalties = dashboardData?.penalties || emptyList;
    const feedback = dashboardData?.feedback || emptyList;
    const users = dashboardData?.users || (isPreviewMode ? emptyList : requests.reduce((records, request) => {
        const userId = request.userId || request.studentId || request.borrowerName;
        if (!userId || records.some((user) => user.userId === userId)) return records;
        return [...records, {
            userId,
            studentId: request.studentId,
            fullName: request.borrowerName || request.studentName || 'Student',
            courseSection: request.courseSection || request.program || request.department,
            accountStatus: 'Active',
            lastActivity: request.updatedAt || request.submittedAt,
        }];
    }, []));
    const today = new Date().toISOString().slice(0, 10);

    const metrics = useMemo(() => {
        const statusCount = (status) => requests.filter(
            (request) => String(request.status || '').toLowerCase() === status.toLowerCase(),
        ).length;
        const overdue = requests.filter((request) => (
            String(request.status || '').toLowerCase() === 'borrowed'
            && request.expectedReturnDate
            && String(request.expectedReturnDate).slice(0, 10) < today
        )).length;
        const unresolvedPenalties = penalties.filter(
            (penalty) => !['resolved', 'paid', 'cleared'].includes(String(penalty.status || '').toLowerCase()),
        ).length;

        return [
            { label: 'Pending review', value: statusCount('Pending'), icon: 'requests', color: '' },
            { label: 'Awaiting release', value: statusCount('Approved'), icon: 'release', color: 'teal' },
            { label: 'Currently borrowed', value: statusCount('Borrowed'), icon: 'equipment', color: 'gold' },
            { label: 'Returns pending', value: statusCount('Return Requested'), icon: 'return', color: '' },
            { label: 'Overdue', value: overdue, icon: 'alert', color: 'gold' },
            { label: 'Unresolved penalties', value: unresolvedPenalties, icon: 'penalty', color: '' },
        ];
    }, [requests, penalties, today]);

    const recentRequests = useMemo(() => [...requests]
        .sort((left, right) => new Date(right.submittedAt || 0) - new Date(left.submittedAt || 0))
        .slice(0, 5), [requests]);

    const pendingActions = requests.filter((request) => (
        ['pending', 'approved', 'return requested'].includes(String(request.status || '').toLowerCase())
    )).slice(0, 4);
    const pendingReturns = requests.filter(
        (request) => String(request.status || '').toLowerCase() === 'return requested',
    ).slice(0, 3);
    const unresolvedPenalties = penalties.filter(
        (penalty) => !['resolved', 'paid', 'cleared'].includes(String(penalty.status || '').toLowerCase()),
    ).slice(0, 3);

    const equipmentName = (equipmentId) => (
        equipment.find((item) => item.equipmentId === equipmentId)?.name || equipmentId || 'Equipment'
    );
    const selectedRequest = requests.find((request) => request.requestId === selectedRequestId);
    const updateReleasedRequest = (updatedRequest) => {
        setDashboardData((currentData) => {
            if (!currentData) return currentData;

            return {
                ...currentData,
                requests: currentData.requests.map((request) => (
                    request.requestId === updatedRequest.requestId ? updatedRequest : request
                )),
            };
        });
    };
    const updateEquipment = (updatedEquipment, action) => {
        setDashboardData((currentData) => {
            if (!currentData) return currentData;

            const currentEquipment = currentData.equipment || emptyList;
            const nextEquipment = action === 'add'
                ? [...currentEquipment, updatedEquipment]
                : action === 'archive'
                    ? currentEquipment.filter((item) => item.equipmentId !== updatedEquipment.equipmentId)
                    : currentEquipment.map((item) => (
                        item.equipmentId === updatedEquipment.equipmentId ? updatedEquipment : item
                    ));

            return { ...currentData, equipment: nextEquipment };
        });
    };
    const updateFeedback = (updatedFeedback) => {
        setDashboardData((currentData) => {
            if (!currentData) return currentData;

            return {
                ...currentData,
                feedback: (currentData.feedback || emptyList).map((entry) => (
                    entry.feedbackId === updatedFeedback.feedbackId ? updatedFeedback : entry
                )),
            };
        });
    };
    const updatePenalty = (updatedPenalty) => {
        setDashboardData((currentData) => {
            if (!currentData) return currentData;
            const existing = (currentData.penalties || emptyList).some(
                (penalty) => penalty.penaltyId === updatedPenalty.penaltyId,
            );
            return {
                ...currentData,
                penalties: existing
                    ? currentData.penalties.map((penalty) => (
                        penalty.penaltyId === updatedPenalty.penaltyId ? updatedPenalty : penalty
                    ))
                    : [...(currentData.penalties || emptyList), updatedPenalty],
            };
        });
    };
    const deactivateUser = (userId, reason) => {
        setDashboardData((currentData) => {
            if (!currentData) return currentData;
            return {
                ...currentData,
                users: (currentData.users || emptyList).map((user) => (
                    user.userId === userId
                        ? { ...user, accountStatus: 'Inactive', deactivationReason: reason }
                        : user
                )),
            };
        });
    };
    const breadcrumbByPage = {
        dashboard: 'Dashboard',
        requests: 'Request Management',
        'request-details': 'Request Management / Request Details',
        'borrowing-records': 'Borrowing Records / Equipment Release',
        equipment: 'Equipment Management',
        'equipment-details': 'Equipment Management / Equipment Details',
        returns: 'Returns & Condition Check',
        penalties: 'Penalty Management',
        'penalty-details': 'Penalty Management / Penalty Details',
        users: 'User Management',
        staff: 'Staff Accounts',
        reports: 'Reports',
        audit: 'Audit Log',
        health: 'System Health',
        settings: 'Settings',
        'penalty-rules': 'Settings / Penalty Rules',
        'admin-account': 'Settings / Admin Account',
        feedback: 'Feedback Management',
    };
    const breadcrumb = breadcrumbByPage[currentPage] || 'Request Management';

    const updateRequest = (updatedRequest, action) => {
        setDashboardData((currentData) => {
            if (!currentData) return currentData;

            return {
                ...currentData,
                requests: currentData.requests.map((request) => (
                    request.requestId === updatedRequest.requestId ? updatedRequest : request
                )),
                equipment: action === 'approve'
                    ? currentData.equipment.map((item) => (
                        item.equipmentId === updatedRequest.equipmentId
                            ? { ...item, availableStock: Math.max(0, item.availableStock - updatedRequest.quantity) }
                            : item
                    ))
                    : currentData.equipment,
            };
        });
    };
    const updateConfirmedReturn = (updatedRequest) => {
        setDashboardData((currentData) => {
            if (!currentData) return currentData;

            const existingRequest = currentData.requests.find(
                (request) => request.requestId === updatedRequest.requestId,
            );
            const shouldRestoreStock = existingRequest
                && String(existingRequest.status || '').toLowerCase() !== 'returned';

            return {
                ...currentData,
                requests: currentData.requests.map((request) => (
                    request.requestId === updatedRequest.requestId ? updatedRequest : request
                )),
                equipment: shouldRestoreStock
                    ? currentData.equipment.map((item) => (
                        item.equipmentId === updatedRequest.equipmentId
                            ? {
                                ...item,
                                availableStock: Math.min(
                                    item.totalStock,
                                    Number(item.availableStock || 0) + Number(updatedRequest.quantity || 0),
                                ),
                            }
                            : item
                    ))
                    : currentData.equipment,
            };
        });
    };
    const reloadDashboardData = () => {
        setLoading(true);
        setError('');
        setReloadKey((currentKey) => currentKey + 1);
    };

    return (
        <div className="admin-dashboard">
            <button
                className={`admin-mobile-scrim${sidebarOpen ? ' is-visible' : ''}`}
                type="button"
                aria-label="Close navigation"
                onClick={() => setSidebarOpen(false)}
            />
            <aside className={`admin-sidebar${sidebarOpen ? ' is-open' : ''}`}>
                <div className="admin-sidebar-brand">
                    <img className="admin-sidebar-logo" src={logo} alt="" />
                    <div>
                        <strong>SSG GEARHUB</strong>
                        <span>ADMIN PORTAL</span>
                    </div>
                </div>
                <nav className="admin-nav" aria-label="Admin navigation">
                    {navigationItems.map((item) => {
                        const isActive = currentPage === item.page
                            || (item.page === 'requests' && currentPage === 'request-details')
                            || (item.page === 'equipment' && currentPage === 'equipment-details')
                            || (item.page === 'penalties' && currentPage === 'penalty-details')
                            || (item.page === 'settings' && currentPage === 'penalty-rules');

                        return (
                        <button
                            key={item.label}
                            className={`admin-nav-item${isActive ? ' is-active' : ''}`}
                            type="button"
                            disabled={!item.page}
                            aria-current={isActive ? 'page' : undefined}
                            title={!item.page ? 'This section is not included in the current admin preview.' : undefined}
                            onClick={() => {
                                setCurrentPage(item.page);
                                setSidebarOpen(false);
                            }}
                        >
                            <Icon name={item.icon} size={18} />
                            <span>{item.label}</span>
                        </button>
                        );
                    })}
                </nav>
                <div className="admin-sidebar-bottom">
                    <button
                        aria-current={currentPage === 'admin-account' ? 'page' : undefined}
                        className={`admin-nav-item${currentPage === 'admin-account' ? ' is-active' : ''}`}
                        onClick={() => {
                            setCurrentPage('admin-account');
                            setSidebarOpen(false);
                        }}
                        type="button"
                    >
                        <Icon name="logout" size={18} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <div className="admin-main">
                <header className="admin-topbar">
                    <div className="admin-topbar-left">
                        <button
                            className="admin-menu-toggle"
                            type="button"
                            aria-label="Open navigation"
                            aria-expanded={sidebarOpen}
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Icon name="menu" size={20} />
                        </button>
                        <div className="admin-breadcrumb">Admin <span aria-hidden="true">/</span> <strong>{breadcrumb}</strong></div>
                    </div>
                    <div className="admin-topbar-right">
                        <button className="admin-notification-button" type="button" aria-label={`${pendingActions.length} pending notifications`}>
                            <Icon name="bell" size={19} />
                            {pendingActions.length > 0 && (
                                <span className="admin-notification-count">{pendingActions.length}</span>
                            )}
                        </button>
                        <button
                            aria-current={currentPage === 'admin-account' ? 'page' : undefined}
                            aria-label="Open admin account"
                            className="admin-profile admin-profile-button"
                            onClick={() => setCurrentPage('admin-account')}
                            type="button"
                        >
                            <div className="admin-avatar" aria-hidden="true">A</div>
                            <div className="admin-profile-copy">
                                <strong>{profileName || 'Administrator'}</strong>
                                <span>System administrator</span>
                            </div>
                        </button>
                    </div>
                </header>

                <main className="admin-content">
                    {error && (
                        <div className="admin-load-error" role="alert">
                            Could not load admin data: {error}
                            <button
                                className="admin-retry-button"
                                type="button"
                                onClick={() => {
                                    setError('');
                                    setLoading(true);
                                    setReloadKey((key) => key + 1);
                                }}
                            >
                                Try again
                            </button>
                        </div>
                    )}

                    {currentPage === 'dashboard' ? (
                        <>
                            <div className="admin-page-heading">
                                <div>
                                    <h1>Admin Dashboard</h1>
                                    <p>Overview of SSG GearHub operations.</p>
                                </div>
                                <span className="admin-date-note">Updated {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date())}</span>
                            </div>

                            {isPreviewMode && (
                                <p className="admin-data-banner" role="status">
                                    Preview dashboard — all displayed requests, inventory, and penalties are sample data.
                                </p>
                            )}

                            {loading ? (
                                <div className="admin-panel admin-loading-state" role="status">
                                    Loading dashboard data…
                                </div>
                            ) : dashboardData && (
                                <>
                                    <section className="admin-metric-grid" aria-label="GearHub summary">
                                        {metrics.map((metric) => (
                                            <article className="admin-metric-card" key={metric.label}>
                                                <div className={`admin-metric-icon ${metric.color}`}>
                                                    <Icon name={metric.icon} size={21} />
                                                </div>
                                                <div>
                                                    <div className="admin-metric-value">{metric.value}</div>
                                                    <div className="admin-metric-label">{metric.label}</div>
                                                </div>
                                            </article>
                                        ))}
                                    </section>

                                    <div className="admin-panel-grid">
                                        <section className="admin-panel">
                                            <div className="admin-panel-header">
                                                <h2>Recent activity</h2>
                                                <button className="admin-panel-link" onClick={() => setCurrentPage('requests')} type="button">
                                                    Open request queue
                                                </button>
                                            </div>
                                            <div className="admin-table-wrap">
                                                <table className="admin-table">
                                                    <thead>
                                                        <tr>
                                                            <th>Request ID</th>
                                                            <th>Borrower</th>
                                                            <th>Equipment</th>
                                                            <th>Submitted</th>
                                                            <th>Status</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {recentRequests.map((request) => (
                                                            <tr key={request.requestId}>
                                                                <td><strong>{request.requestId}</strong></td>
                                                                <td>{getRequestStudentName(request)}</td>
                                                                <td>{equipmentName(request.equipmentId)}</td>
                                                                <td>{formatDate(request.submittedAt)}</td>
                                                                <td><span className={`admin-status ${statusClassName(request.status)}`}>{request.status}</span></td>
                                                            </tr>
                                                        ))}
                                                        {recentRequests.length === 0 && (
                                                            <tr><td colSpan="5"><div className="admin-empty-state">No borrowing activity yet.</div></td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </section>

                                        <section className="admin-panel">
                                            <div className="admin-panel-header">
                                                <h2>Pending actions</h2>
                                                <span>{pendingActions.length} need attention</span>
                                            </div>
                                            <div className="admin-panel-body admin-action-list">
                                                {pendingActions.map((request) => (
                                                    <div className="admin-action-item" key={request.requestId}>
                                                        <div className="admin-action-icon">
                                                            <Icon name={request.status === 'Return Requested' ? 'return' : 'requests'} size={18} />
                                                        </div>
                                                        <div className="admin-action-copy">
                                                            <strong>{request.status === 'Return Requested' ? 'Return inspection' : request.status === 'Approved' ? 'Equipment release' : 'Review request'}</strong>
                                                            <span>{request.requestId} · {equipmentName(request.equipmentId)}</span>
                                                        </div>
                                                        <span className="admin-action-count" aria-label={`${request.quantity || 1} item(s)`}>{request.quantity || 1}</span>
                                                    </div>
                                                ))}
                                                {pendingActions.length === 0 && <div className="admin-empty-state">No pending actions.</div>}
                                            </div>
                                        </section>
                                    </div>

                                    <div className="admin-lower-grid">
                                        <section className="admin-panel">
                                            <div className="admin-panel-header">
                                                <h2>Equipment inventory</h2>
                                                <span>{equipment.length} items</span>
                                            </div>
                                            <div className="admin-panel-body">
                                                {equipment.slice(0, 4).map((item) => (
                                                    <div className="admin-inventory-row" key={item.equipmentId}>
                                                        <div className="admin-inventory-name">
                                                            <strong>{item.name}</strong>
                                                            <span>{item.category || 'Equipment'} · {item.equipmentId}</span>
                                                        </div>
                                                        <span className="admin-stock-value">{item.availableStock} / {item.totalStock} available</span>
                                                    </div>
                                                ))}
                                                {equipment.length === 0 && <div className="admin-empty-state">No equipment records.</div>}
                                            </div>
                                        </section>

                                        <section className="admin-panel">
                                            <div className="admin-panel-header">
                                                <h2>Pending returns</h2>
                                                <span>{pendingReturns.length} awaiting check</span>
                                            </div>
                                            <div className="admin-panel-body">
                                                {pendingReturns.map((request) => (
                                                    <div className="admin-compact-row" key={request.requestId}>
                                                        <div className="admin-compact-copy">
                                                            <strong>{equipmentName(request.equipmentId)}</strong>
                                                            <span>{request.requestId} · {getRequestStudentName(request)}</span>
                                                        </div>
                                                        <span className="admin-status return-requested">Check</span>
                                                    </div>
                                                ))}
                                                {pendingReturns.length === 0 && <div className="admin-empty-state">No returns are waiting for inspection.</div>}
                                            </div>
                                        </section>

                                        <section className="admin-panel">
                                            <div className="admin-panel-header">
                                                <h2>Unresolved penalties</h2>
                                                <span>{unresolvedPenalties.length} open</span>
                                            </div>
                                            <div className="admin-panel-body">
                                                {unresolvedPenalties.map((penalty) => (
                                                    <div className="admin-compact-row" key={penalty.penaltyId}>
                                                        <div className="admin-compact-copy">
                                                            <strong>{penalty.reason || 'Penalty review'}</strong>
                                                            <span>{penalty.requestId} · {formatDate(penalty.assessedDate)}</span>
                                                        </div>
                                                        <span className="admin-stock-value">{Number(penalty.amount || 0).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' })}</span>
                                                    </div>
                                                ))}
                                                {unresolvedPenalties.length === 0 && <div className="admin-empty-state">No unresolved penalties.</div>}
                                            </div>
                                        </section>
                                    </div>
                                </>
                            )}
                        </>
                    ) : loading ? (
                        <div className="admin-panel admin-loading-state" role="status">
                            Loading dashboard data…
                        </div>
                    ) : !dashboardData ? (
                        <div className="admin-panel admin-loading-state" role="status">
                            Dashboard data is unavailable. Use “Try again” above to reload it.
                        </div>
                    ) : currentPage === 'requests' ? (
                        <RequestManagement
                            equipment={equipment}
                            penalties={penalties}
                            requests={requests}
                            onSelectRequest={(requestId) => {
                                setSelectedRequestId(requestId);
                                setCurrentPage('request-details');
                            }}
                        />
                    ) : currentPage === 'borrowing-records' ? (
                        <BorrowingRecords
                            adminName={session.user?.fullName || 'Administrator'}
                            equipment={equipment}
                            onReleased={updateReleasedRequest}
                            requests={requests}
                            token={session.token}
                        />
                    ) : currentPage === 'equipment' ? (
                        <EquipmentManagement
                            equipment={equipment}
                            onEquipmentChange={updateEquipment}
                            onViewEquipment={(equipmentId) => {
                                setSelectedEquipmentId(equipmentId);
                                setCurrentPage('equipment-details');
                            }}
                            requests={requests}
                            token={session.token}
                        />
                    ) : currentPage === 'equipment-details' ? (
                        <EquipmentDetails
                            equipment={equipment.find((item) => item.equipmentId === selectedEquipmentId)}
                            onBack={() => setCurrentPage('equipment')}
                            requests={requests}
                        />
                    ) : currentPage === 'returns' ? (
                        <ReturnsConditionCheck
                            equipment={equipment}
                            onReturnConfirmed={updateConfirmedReturn}
                            onRefreshRequests={reloadDashboardData}
                            requests={requests}
                            token={session.token}
                        />
                    ) : currentPage === 'penalties' ? (
                        <PenaltyManagement
                            equipment={equipment}
                            onPenaltyChange={updatePenalty}
                            onViewPenalty={(penaltyId) => {
                                setSelectedPenaltyId(penaltyId);
                                setCurrentPage('penalty-details');
                            }}
                            penalties={penalties}
                            requests={requests}
                            token={session.token}
                        />
                    ) : currentPage === 'penalty-details' ? (
                        <PenaltyDetails
                            equipment={equipment}
                            onBack={() => setCurrentPage('penalties')}
                            penalties={penalties.find((penalty) => penalty.penaltyId === selectedPenaltyId)}
                            requests={requests}
                        />
                    ) : currentPage === 'users' ? (
                        <UserManagement
                            equipment={equipment}
                            onUserDeactivated={deactivateUser}
                            penalties={penalties}
                            requests={requests}
                            users={users}
                        />
                    ) : currentPage === 'staff' ? (
                        <StaffManagement />
                    ) : currentPage === 'audit' ? (
                        <AuditLog />
                    ) : currentPage === 'health' ? (
                        <SystemHealth />
                    ) : currentPage === 'reports' ? (
                        <Reports
                            equipment={equipment}
                            penalties={penalties}
                            requests={requests}
                        />
                    ) : currentPage === 'settings' ? (
                        <Settings
                            adminName={profileName}
                            notificationPreferences={notificationPreferences}
                            onNotificationPreferencesChange={setNotificationPreferences}
                            onOpenPenaltyRules={() => setCurrentPage('penalty-rules')}
                            onProfileNameChange={setProfileName}
                        />
                    ) : currentPage === 'penalty-rules' ? (
                        <PenaltyRules
                            onBack={() => setCurrentPage('settings')}
                            onSavePolicy={setPenaltyPolicy}
                            policy={penaltyPolicy}
                        />
                    ) : currentPage === 'admin-account' ? (
                        <AdminAccount
                            account={session.user?.email || 'SSG Administrator'}
                            adminName={profileName}
                            onLogout={onLogout}
                            onProfileNameChange={setProfileName}
                            role={session.user?.role || 'Administrator'}
                        />
                    ) : currentPage === 'feedback' ? (
                        <FeedbackManagement
                            equipment={equipment}
                            feedback={feedback}
                            onFeedbackUpdated={updateFeedback}
                            requests={requests}
                            token={session.token}
                        />
                    ) : (
                        <RequestDetails
                            equipment={equipment}
                            onBack={() => setCurrentPage('requests')}
                            onUpdated={updateRequest}
                            request={selectedRequest}
                            token={session.token}
                        />
                    )}
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
