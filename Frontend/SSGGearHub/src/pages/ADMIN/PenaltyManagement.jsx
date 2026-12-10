import { useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { apiRequest, getApiErrorMessage, isPreviewMode } from '../../api';
import { formatRequestDate, getRequestEquipment, getRequestStudentName } from '../../requestHelpers';

const formatCurrency = (amount) => Number(amount || 0).toLocaleString('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

const PenaltyManagement = ({ equipment, penalties, requests, token, onPenaltyChange }) => {
    const [activeTab, setActiveTab] = useState('All');
    const [search, setSearch] = useState('');
    const [selectedRequestId, setSelectedRequestId] = useState('');
    const [reason, setReason] = useState('');
    const [amount, setAmount] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [resolvingId, setResolvingId] = useState('');
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const eligibleRequests = useMemo(() => {
        const penalizedRequestIds = new Set(penalties.map((penalty) => penalty.requestId));
        return requests
            .filter((request) => (
                String(request.status || '').toLowerCase() === 'returned'
                && request.adminReturnConfirmed === true
                && !penalizedRequestIds.has(request.requestId)
            ))
            .sort((left, right) => new Date(right.returnedAt || right.actualReturnDate || 0) - new Date(left.returnedAt || left.actualReturnDate || 0));
    }, [penalties, requests]);

    const selectedRequest = eligibleRequests.find((request) => request.requestId === selectedRequestId);

    const visiblePenalties = useMemo(() => penalties.filter((penalty) => {
        const status = String(penalty.status || '').toLowerCase();
        const matchesTab = activeTab === 'All'
            || (activeTab === 'Unpaid' && status === 'unpaid')
            || (activeTab === 'Paid' && status === 'paid');
        const query = search.trim().toLowerCase();
        const request = requests.find((entry) => entry.requestId === penalty.requestId);
        const item = equipment.find((entry) => entry.equipmentId === request?.equipmentId);
        const matchesSearch = !query || [
            penalty.penaltyId,
            penalty.requestId,
            penalty.reason,
            getRequestStudentName(request || {}),
            item?.name,
        ].some((value) => String(value || '').toLowerCase().includes(query));
        return matchesTab && matchesSearch;
    }), [activeTab, equipment, penalties, requests, search]);

    const unpaidCount = penalties.filter((penalty) => String(penalty.status || '').toLowerCase() === 'unpaid').length;
    const paidCount = penalties.filter((penalty) => String(penalty.status || '').toLowerCase() === 'paid').length;

    const selectEligibleRequest = (request) => {
        setSelectedRequestId(request.requestId);
        setError('');
        setNotice('');
    };

    const createPenalty = async () => {
        if (isPreviewMode || !token) {
            setError('Penalty changes require a real Admin session.');
            return;
        }
        if (!selectedRequest) {
            setError('Select an eligible returned borrowing request.');
            return;
        }
        const trimmedReason = reason.trim();
        const numericAmount = Number(amount);
        if (!trimmedReason) {
            setError('Enter a penalty reason.');
            return;
        }
        if (trimmedReason.length > 500) {
            setError('Reason must be 500 characters or fewer.');
            return;
        }
        if (!Number.isFinite(numericAmount) || numericAmount < 0.01 || numericAmount > 99999999.99) {
            setError('Enter an amount between ₱0.01 and ₱99,999,999.99.');
            return;
        }

        setSubmitting(true);
        setError('');
        setNotice('');
        try {
            const createdPenalty = await apiRequest('/penalties', {
                method: 'POST',
                token,
                body: {
                    requestId: selectedRequest.requestId,
                    reason: trimmedReason,
                    amount: numericAmount,
                },
            });
            onPenaltyChange?.(createdPenalty);
            setNotice(`Penalty ${createdPenalty.penaltyId} was created with status ${createdPenalty.status}.`);
            setReason('');
            setAmount('');
            setSelectedRequestId('');
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    const resolvePenalty = async (penalty) => {
        if (isPreviewMode || !token) {
            setError('Penalty changes require a real Admin session.');
            return;
        }
        if (!penalty || String(penalty.status || '').toLowerCase() !== 'unpaid' || resolvingId) return;

        setResolvingId(penalty.penaltyId);
        setError('');
        setNotice('');
        try {
            const updatedPenalty = await apiRequest(`/penalties/${encodeURIComponent(penalty.penaltyId)}/resolve`, {
                method: 'PATCH',
                token,
            });
            onPenaltyChange?.(updatedPenalty);
            setNotice(`Penalty ${updatedPenalty.penaltyId} was marked resolved.`);
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
        } finally {
            setResolvingId('');
        }
    };

    return (
        <div className="penalty-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Penalty Management</h1>
                    <p>Create penalties for confirmed returns and record administrative resolution of unpaid penalties.</p>
                </div>
                <span className="admin-date-note">Live records</span>
            </div>

            <p className="admin-data-banner" role="status">
                Eligibility requires a Returned request with AdminReturnConfirmed set to true and no existing penalty for the request.
            </p>

            {isPreviewMode && <p className="admin-data-banner" role="status">Penalty creation and resolution are disabled in sample preview because these workflows require an authenticated session.</p>}
            {notice && <p className="request-inline-success" role="status"><Icon name="check" size={17} />{notice}</p>}
            {error && <p className="request-inline-error" role="alert"><Icon name="alert" size={17} />{error}</p>}

            <section className="penalty-metric-grid" aria-label="Penalty summary">
                <article className="admin-metric-card penalty-metric-card"><div className="admin-metric-icon"><Icon name="penalty" size={20} /></div><div><div className="penalty-metric-label">Eligible requests</div><div className="penalty-metric-value">{eligibleRequests.length}</div></div></article>
                <article className="admin-metric-card penalty-metric-card"><div className="admin-metric-icon gold"><Icon name="alert" size={20} /></div><div><div className="penalty-metric-label">Unpaid</div><div className="penalty-metric-value">{unpaidCount}</div></div></article>
                <article className="admin-metric-card penalty-metric-card"><div className="admin-metric-icon teal"><Icon name="check" size={20} /></div><div><div className="penalty-metric-label">Paid</div><div className="penalty-metric-value">{paidCount}</div></div></article>
            </section>

            <section className="admin-panel penalty-assessment-panel">
                <div className="admin-panel-header">
                    <div><h2>Create penalty</h2><span>Select an eligible returned borrowing request</span></div>
                </div>

                {eligibleRequests.length === 0 ? (
                    <div className="request-empty-row">
                        <strong>No eligible returned requests</strong>
                        <span>Only confirmed returned requests without a penalty can be assessed.</span>
                    </div>
                ) : (
                    <div className="penalty-create-grid">
                        <div className="eligible-request-list">
                            {eligibleRequests.map((request) => {
                                const item = getRequestEquipment(request, equipment);
                                return (
                                    <button
                                        className={`eligible-request-button${selectedRequestId === request.requestId ? ' is-selected' : ''}`}
                                        key={request.requestId}
                                        onClick={() => selectEligibleRequest(request)}
                                        type="button"
                                        disabled={submitting}
                                    >
                                        <strong>{request.requestId}</strong>
                                        <span>{item?.name || request.equipmentId} · {getRequestStudentName(request)} · Qty {request.quantity || 1}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="penalty-create-form">
                            <label className="equipment-field">
                                <span>Reason <b>*</b></span>
                                <textarea
                                    maxLength={500}
                                    onChange={(event) => setReason(event.target.value)}
                                    placeholder="Describe the penalty reason"
                                    value={reason}
                                    disabled={submitting}
                                />
                            </label>
                            <label className="equipment-field">
                                <span>Amount <b>*</b></span>
                                <input
                                    max="99999999.99"
                                    min="0.01"
                                    onChange={(event) => setAmount(event.target.value)}
                                    step="0.01"
                                    type="number"
                                    value={amount}
                                    disabled={submitting}
                                />
                            </label>
                            <div className="equipment-form-actions">
                                <button
                                    className="request-action-button"
                                    disabled={submitting || !selectedRequestId || isPreviewMode || !token}
                                    onClick={createPenalty}
                                    type="button"
                                >
                                    {submitting ? 'Creating…' : 'Create penalty'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </section>

            <section className="admin-panel penalty-queue-panel">
                <div className="admin-panel-header penalty-queue-heading">
                    <div><h2>Penalty queue</h2><span>{visiblePenalties.length} records shown</span></div>
                </div>
                <div className="penalty-toolbar">
                    <div className="penalty-tabs" role="tablist" aria-label="Penalty statuses">
                        {['All', 'Unpaid', 'Paid'].map((tab) => (
                            <button className={activeTab === tab ? 'is-active' : ''} key={tab} onClick={() => setActiveTab(tab)} role="tab" type="button">
                                {tab}
                            </button>
                        ))}
                    </div>
                    <label className="request-search penalty-search">
                        <Icon name="search" size={16} />
                        <span className="visually-hidden">Search penalties</span>
                        <input onChange={(event) => setSearch(event.target.value)} placeholder="Search penalty ID, request, or reason" type="search" value={search} />
                    </label>
                </div>

                <div className="penalty-table-wrap">
                    <table className="penalty-table">
                        <thead><tr><th>Penalty</th><th>Request</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
                        <tbody>
                            {visiblePenalties.map((penalty) => {
                                const status = String(penalty.status || '').toLowerCase();
                                const isUnpaid = status === 'unpaid';
                                const isPaid = status === 'paid';
                                const statusClass = isUnpaid || isPaid ? status : 'unknown';
                                const statusLabel = String(penalty.status || 'Unknown');
                                return (
                                    <tr key={penalty.penaltyId}>
                                        <td><strong>{penalty.penaltyId}</strong><p>{penalty.reason}</p></td>
                                        <td>{penalty.requestId}</td>
                                        <td><strong>{formatCurrency(penalty.amount)}</strong></td>
                                        <td><span className={`admin-status ${statusClass}`}>{statusLabel}</span></td>
                                        <td>
                                            {isUnpaid ? (
                                                <button
                                                    className="request-action-button"
                                                    disabled={Boolean(resolvingId) || isPreviewMode || !token}
                                                    onClick={() => resolvePenalty(penalty)}
                                                    type="button"
                                                >
                                                    {resolvingId === penalty.penaltyId ? 'Resolving…' : 'Mark resolved'}
                                                </button>
                                            ) : isPaid ? (
                                                <span>{penalty.resolvedDate ? `Resolved ${formatRequestDate(penalty.resolvedDate, true)}` : 'Resolved'}</span>
                                            ) : (
                                                <span className="penalty-no-action">No action</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                            {visiblePenalties.length === 0 && (
                                <tr><td colSpan="5"><div className="request-empty-row"><strong>No penalties found</strong><span>Try another status or search term.</span></div></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default PenaltyManagement;
