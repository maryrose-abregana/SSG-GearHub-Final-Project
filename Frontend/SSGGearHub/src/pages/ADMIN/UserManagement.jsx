import { useState } from 'react';
import Icon from '../../components/Icon';
import { isPreviewMode } from '../../api';
import { formatRequestDate, getRequestStudentName } from '../../requestHelpers';

const UserManagement = ({ equipment, onUserDeactivated, penalties, requests, users }) => {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [accountFilter, setAccountFilter] = useState('Active');
    const [selectedId, setSelectedId] = useState(users.find((user) => user.studentId === '2026-004')?.userId || users[0]?.userId || '');
    const [deactivationReason, setDeactivationReason] = useState('');
    const [deactivationStep, setDeactivationStep] = useState('');
    const [validation, setValidation] = useState('');

    const normalizedStatus = (value) => String(value || '').toLowerCase();
    const userRequests = (user) => requests.filter((request) => (
        request.userId === user.userId
        || (user.requestIds || []).includes(request.requestId)
    ));
    const userPenalties = (user) => {
        const requestIds = new Set(userRequests(user).map((request) => request.requestId));
        return penalties.filter((penalty) => (
            penalty.userId === user.userId || requestIds.has(penalty.requestId)
        ));
    };

    const visibleUsers = users.filter((user) => {
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || [
            user.studentId,
            user.fullName,
            user.courseSection,
        ].some((value) => String(value || '').toLowerCase().includes(query));
        const accountStatus = normalizedStatus(user.accountStatus || 'Active');
        const matchesAccount = accountFilter === 'All'
            || accountStatus === accountFilter.toLowerCase();
        const relatedRequests = userRequests(user);
        const hasBorrowing = relatedRequests.some((request) => (
            ['approved', 'borrowed', 'return requested'].includes(normalizedStatus(request.status))
        ));
        const hasPenalty = userPenalties(user).some((penalty) => (
            !['paid', 'resolved', 'waived', 'cleared'].includes(normalizedStatus(penalty.status))
        ));
        const matchesStatus = statusFilter === 'All'
            || (statusFilter === 'Borrowing' && hasBorrowing)
            || (statusFilter === 'Penalties' && hasPenalty);
        return matchesSearch && matchesAccount && matchesStatus;
    });

    const selectedUser = users.find((user) => user.userId === selectedId);
    const selectedRequests = selectedUser ? userRequests(selectedUser) : [];
    const selectedPenalties = selectedUser ? userPenalties(selectedUser) : [];
    const activeBorrowings = selectedRequests.filter((request) => (
        ['approved', 'borrowed', 'return requested'].includes(normalizedStatus(request.status))
    ));
    const unresolvedPenalties = selectedPenalties.filter((penalty) => (
        !['paid', 'resolved', 'waived', 'cleared'].includes(normalizedStatus(penalty.status))
    ));

    const startDeactivation = () => {
        setDeactivationReason('');
        setValidation('');
        setDeactivationStep('reason');
    };

    const reviewDeactivation = () => {
        if (deactivationReason.trim().length < 3) {
            setValidation('A reason with at least 3 characters is required.');
            return;
        }
        setValidation('');
        setDeactivationStep('confirm');
    };

    const confirmDeactivation = () => {
        if (!selectedUser || deactivationReason.trim().length < 3) {
            setValidation('A reason with at least 3 characters is required.');
            setDeactivationStep('reason');
            return;
        }
        onUserDeactivated(selectedUser.userId, deactivationReason.trim());
        setDeactivationStep('');
        setValidation('');
    };

    return (
        <div className="users-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Users Management</h1>
                    <p>{isPreviewMode ? 'Sample environment' : 'Borrower records'} · Snapshot as of {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date())}</p>
                </div>
            </div>

            {isPreviewMode ? (
                <p className="admin-data-banner" role="status">
                    Preview mode: account changes update sample data only and are not saved.
                </p>
            ) : (
                <p className="admin-data-banner" role="status">
                    Showing borrower information from available request records. Account status changes are not enabled because the backend has no admin user-management endpoint.
                </p>
            )}

            <div className="users-toolbar">
                <label className="request-search users-search">
                    <Icon name="bell" size={15} />
                    <span className="visually-hidden">Search students</span>
                    <input
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search students..."
                        type="search"
                        value={search}
                    />
                </label>
                <label>
                    <span className="visually-hidden">Filter by activity</span>
                    <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
                        <option value="All">Status: All</option>
                        <option value="Borrowing">Status: Borrowing</option>
                        <option value="Penalties">Status: Penalties</option>
                    </select>
                </label>
                <label>
                    <span className="visually-hidden">Filter by account</span>
                    <select onChange={(event) => setAccountFilter(event.target.value)} value={accountFilter}>
                        <option value="All">Account: All</option>
                        <option value="Active">Account: Active</option>
                        <option value="Inactive">Account: Inactive</option>
                    </select>
                </label>
            </div>

            <section className="admin-panel users-table-panel" aria-label="User records">
                <div className="users-table-wrap">
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Status</th>
                                <th>Borrowing</th>
                                <th>Penalties</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleUsers.map((user) => {
                                const borrowingCount = userRequests(user).filter((request) => (
                                    ['approved', 'borrowed', 'return requested'].includes(normalizedStatus(request.status))
                                )).length;
                                const penaltyCount = userPenalties(user).filter((penalty) => (
                                    !['paid', 'resolved', 'waived', 'cleared'].includes(normalizedStatus(penalty.status))
                                )).length;
                                const isActive = normalizedStatus(user.accountStatus || 'Active') === 'active';
                                return (
                                    <tr className={selectedId === user.userId ? 'is-selected' : ''} key={user.userId}>
                                        <td><strong>{user.studentId || 'Not provided'}</strong></td>
                                        <td>{user.fullName || getRequestStudentName(userRequests(user)[0] || {})}</td>
                                        <td>{user.courseSection || user.program || 'Not provided'}</td>
                                        <td><span className={`user-account-status ${isActive ? 'active' : 'inactive'}`}>{isActive ? 'Active' : 'Inactive'}</span></td>
                                        <td>{borrowingCount}</td>
                                        <td>{penaltyCount}</td>
                                        <td>
                                            <button className="user-view-button" onClick={() => {
                                                setSelectedId(user.userId);
                                                setDeactivationStep('');
                                                setValidation('');
                                            }} type="button">View</button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {visibleUsers.length === 0 && (
                                <tr><td colSpan="7"><div className="request-empty-row"><strong>No users found</strong><span>Adjust your search or filters.</span></div></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="users-table-footer">
                    Showing {visibleUsers.length ? 1 : 0}–{visibleUsers.length} of {users.length} students
                    <div>
                        <button className="request-mini-action" disabled={!selectedUser} onClick={() => setSelectedId(selectedUser?.userId || '')} type="button">View Details</button>
                        <button
                            className="user-deactivate-button"
                            disabled={!isPreviewMode || !selectedUser || normalizedStatus(selectedUser.accountStatus || 'Active') !== 'active'}
                            onClick={startDeactivation}
                            type="button"
                        >
                            Deactivate
                        </button>
                    </div>
                </div>
            </section>

            {selectedUser && (
                <section className="admin-panel user-details-panel">
                    <div className="user-details-heading">
                        <div>
                            <h2>{selectedUser.fullName} · {selectedUser.studentId}</h2>
                            <p>{normalizedStatus(selectedUser.accountStatus || 'Active') === 'active' ? 'Active account' : 'Inactive account'} · {activeBorrowings.length} active borrowing · {unresolvedPenalties.length} unresolved penalty</p>
                        </div>
                        {activeBorrowings.some((request) => normalizedStatus(request.status) === 'return requested') && (
                            <span className="admin-status return-requested">Return pending</span>
                        )}
                    </div>

                    <div className="user-summary-grid">
                        <div><span>Account status</span><strong>{selectedUser.accountStatus || 'Active'}</strong></div>
                        <div><span>Borrowing</span><strong>{activeBorrowings.length} active</strong></div>
                        <div><span>Penalties</span><strong>{unresolvedPenalties.length} unresolved</strong></div>
                        <div><span>Last activity</span><strong>{formatRequestDate(selectedUser.lastActivity || selectedUser.createdAt, true)}</strong></div>
                    </div>

                    <div className="user-info-grid">
                        <div><span>Student ID</span><strong>{selectedUser.studentId || 'Not provided'}</strong></div>
                        <div><span>Course</span><strong>{selectedUser.courseSection || selectedUser.program || 'Not provided'}</strong></div>
                        <div><span>Last activity</span><strong>{formatRequestDate(selectedUser.lastActivity || selectedUser.createdAt, true)}</strong></div>
                    </div>

                    <section className="user-history-section">
                        <h3>Borrowing history</h3>
                        {selectedRequests.length ? selectedRequests.map((request) => {
                            const item = equipment.find((entry) => entry.equipmentId === request.equipmentId);
                            const overdue = request.expectedReturnDate
                                && String(request.expectedReturnDate).slice(0, 10) < new Date().toISOString().slice(0, 10)
                                && ['borrowed', 'return requested'].includes(normalizedStatus(request.status));
                            return (
                                <article className="user-borrowing-record" key={request.requestId}>
                                    <div className="user-record-title">
                                        <div><strong>{request.requestId}</strong><span>{item?.name || request.equipmentId} · Qty {request.quantity || 1}</span></div>
                                        <div>
                                            <span className={`admin-status ${normalizedStatus(request.status).replace(/\s+/g, '-')}`}>{request.status}</span>
                                            {overdue && <span className="admin-status rejected">Overdue</span>}
                                        </div>
                                    </div>
                                    <div className="user-borrowing-dates">
                                        <div><span>Released</span><strong>{formatRequestDate(request.releasedAt, true)}</strong></div>
                                        <div><span>Due</span><strong>{formatRequestDate(request.expectedReturnDate, true)}</strong></div>
                                        <div><span>Return requested</span><strong>{formatRequestDate(request.submittedAt, true)}</strong></div>
                                    </div>
                                </article>
                            );
                        }) : <div className="request-empty-row"><strong>No borrowing history</strong><span>This account has no borrowing records.</span></div>}
                    </section>

                    <section className="user-history-section user-penalty-history">
                        <h3>Pending assessment</h3>
                        {selectedPenalties.length ? selectedPenalties.map((penalty) => (
                            <article className="user-penalty-record" key={penalty.penaltyId}>
                                <div><strong>{penalty.penaltyId}</strong><span>Linked to {penalty.requestId}</span></div>
                                <div><span className="admin-status pending">Pending review</span><small>{penalty.amount ? `Amount: ${penalty.amount}` : 'Amount not set'}</small></div>
                                <div className="user-penalty-facts">
                                    <span><small>Reason</small><strong>{penalty.reason || 'Not recorded'}</strong></span>
                                    <span><small>Status</small><strong>{penalty.status || 'Unresolved'}</strong></span>
                                    <span><small>Amount</small><strong>{penalty.amount || 'Not assessed'}</strong></span>
                                </div>
                            </article>
                        )) : <div className="request-empty-row"><strong>No penalty records</strong><span>There are no penalties associated with this account.</span></div>}
                        <div className="user-history-actions">
                            <button className="request-mini-action" type="button">View Details</button>
                            <button
                                className="user-deactivate-button"
                                disabled={!isPreviewMode || normalizedStatus(selectedUser.accountStatus || 'Active') !== 'active'}
                                onClick={startDeactivation}
                                type="button"
                            >Deactivate</button>
                        </div>
                    </section>

                    {deactivationStep && (
                        <section className="user-deactivation-card">
                            <h3>Deactivate account</h3>
                            {deactivationStep === 'reason' ? (
                                <>
                                    <p>Required reason is missing. Complete the form before confirming.</p>
                                    <label>
                                        <span>Reason for deactivation</span>
                                        <textarea
                                            onChange={(event) => {
                                                setDeactivationReason(event.target.value);
                                                setValidation('');
                                            }}
                                            placeholder="Enter reason..."
                                            rows="2"
                                            value={deactivationReason}
                                        />
                                    </label>
                                    {validation && <strong className="user-deactivation-validation">{validation}</strong>}
                                    <div className="user-deactivation-actions">
                                        <button className="request-mini-action" onClick={() => setDeactivationStep('')} type="button">Cancel</button>
                                        <button className="user-deactivate-button" onClick={reviewDeactivation} type="button">Deactivate</button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p>Reason saved. Account will be marked inactive while preserving audit and transaction history.</p>
                                    {(activeBorrowings.length > 0 || unresolvedPenalties.length > 0) && (
                                        <p className="user-deactivation-warning">Return pending and unresolved penalty require administrative review.</p>
                                    )}
                                    <label>
                                        <span>Reason for deactivation</span>
                                        <textarea onChange={(event) => setDeactivationReason(event.target.value)} rows="2" value={deactivationReason} />
                                    </label>
                                    <div className="user-deactivation-actions">
                                        <button className="request-mini-action" onClick={() => setDeactivationStep('')} type="button">Cancel</button>
                                        <button className="request-action-button" onClick={confirmDeactivation} type="button">Confirm</button>
                                    </div>
                                </>
                            )}
                        </section>
                    )}
                </section>
            )}
        </div>
    );
};

export default UserManagement;
