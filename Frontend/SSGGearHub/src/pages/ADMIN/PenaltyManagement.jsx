import { useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { apiRequest, getApiErrorMessage, isPreviewMode } from '../../api';
import { formatRequestDate } from '../../requestHelpers';

const formatCurrency = (amount) => Number(amount || 0).toLocaleString('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

const PenaltyManagement = ({ equipment, onPenaltyChange, onViewPenalty, penalties, requests, token }) => {
    const [activeTab, setActiveTab] = useState('All');
    const [search, setSearch] = useState('');
    const [selectedId, setSelectedId] = useState(penalties[0]?.penaltyId || '');
    const [amount, setAmount] = useState('');
    const [adminNotes, setAdminNotes] = useState('');
    const [status, setStatus] = useState('Pending assessment');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const visiblePenalties = useMemo(() => penalties.filter((penalty) => {
        const penaltyStatus = String(penalty.status || '').toLowerCase();
        const matchesTab = activeTab === 'All'
            || (activeTab === 'Pending assessment' && ['pending', 'pending assessment', 'not assessed'].includes(penaltyStatus))
            || (activeTab === 'Assessed' && ['unpaid', 'assessed'].includes(penaltyStatus))
            || (activeTab === 'Paid' && ['paid', 'resolved'].includes(penaltyStatus));
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || [
            penalty.penaltyId,
            penalty.requestId,
            penalty.reason,
        ].some((value) => String(value || '').toLowerCase().includes(query));
        return matchesTab && matchesSearch;
    }), [activeTab, penalties, search]);

    const selectedPenalty = penalties.find((penalty) => penalty.penaltyId === selectedId);
    const relatedRequest = selectedPenalty
        ? requests.find((request) => request.requestId === selectedPenalty.requestId)
        : undefined;
    const relatedEquipment = relatedRequest
        ? equipment.find((item) => item.equipmentId === relatedRequest.equipmentId)
        : undefined;

    const selectPenalty = (penalty) => {
        setSelectedId(penalty.penaltyId);
        setAmount(penalty.amount ? String(penalty.amount) : '');
        setAdminNotes(penalty.adminNotes || '');
        setStatus(penalty.status === 'Paid' || penalty.status === 'Resolved' ? 'Paid' : 'Pending assessment');
        setError('');
        setNotice('');
    };

    const handleAssess = async () => {
        if (!selectedPenalty || !relatedRequest) {
            setError('Select a penalty record before saving.');
            return;
        }
        if (!amount || Number(amount) <= 0) {
            setError('Enter a penalty amount greater than zero.');
            return;
        }

        setSubmitting(true);
        setError('');
        setNotice('');
        try {
            const updatedPenalty = isPreviewMode
                ? {
                    ...selectedPenalty,
                    amount: Number(amount),
                    reason: selectedPenalty.reason,
                    status: 'Assessed',
                    adminNotes,
                }
                : await apiRequest('/penalties', {
                    method: 'POST',
                    token,
                    body: {
                        requestId: selectedPenalty.requestId,
                        reason: selectedPenalty.reason,
                        amount: Number(amount),
                    },
                });
            onPenaltyChange(updatedPenalty);
            setStatus(updatedPenalty.status === 'Unpaid' ? 'Assessed' : updatedPenalty.status);
            setNotice('Penalty assessment saved successfully.');
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    const handleResolve = async () => {
        if (!selectedPenalty) return;
        setSubmitting(true);
        setError('');
        setNotice('');
        try {
            const updatedPenalty = isPreviewMode
                ? { ...selectedPenalty, status: 'Paid' }
                : await apiRequest(`/penalties/${encodeURIComponent(selectedPenalty.penaltyId)}/resolve`, {
                    method: 'PATCH',
                    token,
                });
            onPenaltyChange(updatedPenalty);
            setStatus('Paid');
            setNotice('Penalty marked as paid.');
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    const openCount = penalties.filter((penalty) => (
        ['pending', 'pending assessment', 'not assessed'].includes(String(penalty.status || '').toLowerCase())
    )).length;
    const assessedCount = penalties.filter((penalty) => (
        ['assessed', 'unpaid'].includes(String(penalty.status || '').toLowerCase())
    )).length;
    const paidCount = penalties.filter((penalty) => (
        ['paid', 'resolved'].includes(String(penalty.status || '').toLowerCase())
    )).length;

    const metrics = [
        { label: 'Open penalties', value: openCount, detail: 'No official amounts recorded yet', icon: 'penalty', color: '' },
        { label: 'Assessed', value: assessedCount, detail: 'No official amounts recorded yet', icon: 'reports', color: 'blue' },
        { label: 'Paid', value: paidCount, detail: 'No payment recorded this sample', icon: 'check', color: 'teal' },
        { label: 'Waived', value: 0, detail: 'No waiver approved in this sample', icon: 'clock', color: 'gold' },
    ];

    const penaltyStatusLabel = selectedPenalty?.status === 'Assessed' || selectedPenalty?.status === 'Unpaid'
        ? 'Assessed'
        : selectedPenalty?.status === 'Paid' || selectedPenalty?.status === 'Resolved'
            ? 'Paid'
            : 'Pending assessment';

    return (
        <div className="penalty-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Penalty Management</h1>
                    <p>Sample environment · Snapshot as of {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date())}</p>
                </div>
            </div>

            {isPreviewMode ? (
                <p className="admin-data-banner" role="status">
                    Preview mode: penalty assessments and payment updates only change sample data.
                </p>
            ) : (
                <p className="admin-data-banner" role="status">
                    Penalties can be assessed only after an administrator confirms the equipment return.
                </p>
            )}

            <section className="penalty-metric-grid" aria-label="Penalty summary">
                {metrics.map((metric) => (
                    <article className="admin-metric-card penalty-metric-card" key={metric.label}>
                        <div className={`admin-metric-icon ${metric.color}`}>
                            <Icon name={metric.icon} size={20} />
                        </div>
                        <div>
                            <div className="penalty-metric-label">{metric.label}</div>
                            <div className="penalty-metric-value">{metric.value}</div>
                            <small>{metric.detail}</small>
                        </div>
                    </article>
                ))}
            </section>

            <section className="admin-panel penalty-queue-panel">
                <div className="admin-panel-header penalty-queue-heading">
                    <h2>Penalty queue</h2>
                    <span>{visiblePenalties.length} unresolved record</span>
                </div>
                <div className="penalty-tabs" role="tablist" aria-label="Penalty statuses">
                    {['All', 'Pending assessment', 'Assessed', 'Paid'].map((tab) => (
                        <button
                            className={activeTab === tab ? 'is-active' : ''}
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            role="tab"
                            type="button"
                        >
                            {tab}
                        </button>
                    ))}
                </div>
                <label className="request-search penalty-search">
                    <Icon name="search" size={16} />
                    <span className="visually-hidden">Search penalties</span>
                    <input
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search ID, student, or equipment"
                        type="search"
                        value={search}
                    />
                </label>
                <div className="penalty-table-wrap">
                    <table className="penalty-table">
                        <thead>
                            <tr>
                                <th>Penalty</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visiblePenalties.map((penalty) => {
                                const request = requests.find((entry) => entry.requestId === penalty.requestId);
                                const item = equipment.find((entry) => entry.equipmentId === request?.equipmentId);
                                const displayStatus = penalty.status === 'Paid' || penalty.status === 'Resolved'
                                    ? 'Paid'
                                    : penalty.status === 'Assessed' || penalty.status === 'Unpaid'
                                        ? 'Assessed'
                                        : 'Pending assessment';
                                return (
                                    <tr className={selectedId === penalty.penaltyId ? 'is-selected' : ''} key={penalty.penaltyId}>
                                        <td>
                                            <div className="penalty-record-cell">
                                                <span className="penalty-record-icon"><Icon name="penalty" size={16} /></span>
                                                <div>
                                                    <strong>{penalty.penaltyId}</strong>
                                                    <p>{item?.name || 'Equipment'} · BOR-2026-013 · {request?.purpose || 'Borrowing record'} · Qty {request?.quantity || 1}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span>Amount</span>
                                            <strong>{penalty.amount ? formatCurrency(penalty.amount) : 'Not assessed'}</strong>
                                        </td>
                                        <td>
                                            <span>Status</span>
                                            <strong>{displayStatus}</strong>
                                        </td>
                                        <td>
                                            <div className="penalty-row-actions">
                                                <button
                                                    className="request-mini-action"
                                                    onClick={() => onViewPenalty?.(penalty.penaltyId)}
                                                    type="button"
                                                >
                                                    View details
                                                </button>
                                                {displayStatus === 'Pending assessment' && (
                                                    <button className="request-action-button" onClick={() => selectPenalty(penalty)} type="button">Review assessment</button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {visiblePenalties.length === 0 && (
                                <tr>
                                    <td colSpan="4">
                                        <div className="request-empty-row">
                                            <strong>No penalties found</strong>
                                            <span>Try another status or search term.</span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {selectedPenalty && (
                <section className="admin-panel penalty-assessment-panel">
                    <div className="admin-panel-header penalty-assessment-heading">
                        <h2>Assessment form</h2>
                        <span>{selectedPenalty.penaltyId}</span>
                    </div>
                    <div className="penalty-assessment-list">
                        <div><Icon name="records" size={15} /><span><strong>Related borrowing</strong><small>{selectedPenalty.requestId} · {relatedEquipment?.name || 'Equipment'} · Qty {relatedRequest?.quantity || 1}</small></span></div>
                        <div><Icon name="records" size={15} /><span><strong>Inspection review</strong><small>Physical receipt / inspection has not yet been recorded</small></span></div>
                        <div><Icon name="records" size={15} /><span><strong>Reason</strong><small>Late return · Minor damage · Major damage · Missing accessories</small></span></div>
                        <div><Icon name="records" size={15} /><span><strong>Approved policy reference</strong><small>Required before final assessment</small></span></div>
                        <div><Icon name="records" size={15} /><span><strong>Transparent calculation / amount</strong><small>Official rate or penalty charges must be attached</small></span></div>
                        <div><Icon name="records" size={15} /><span><strong>Admin notes</strong><small>Recorded reason and approved policy required before resolution</small></span></div>
                    </div>

                    <div className="penalty-assessment-fields">
                        <label>
                            <span>Final assessment</span>
                            <strong>Disabled until all evidence and policy checks are completed</strong>
                        </label>
                        <label>
                            <span>Amount</span>
                            <input
                                min="0.01"
                                onChange={(event) => setAmount(event.target.value)}
                                placeholder="Not assessed"
                                step="0.01"
                                type="number"
                                value={amount}
                            />
                        </label>
                        <label>
                            <span>Assessment date</span>
                            <input
                                readOnly
                                value={formatRequestDate(selectedPenalty.assessedDate, true)}
                            />
                        </label>
                        <label>
                            <span>Status</span>
                            <input readOnly value={status} />
                        </label>
                        <label>
                            <span>Admin notes</span>
                            <textarea
                                onChange={(event) => setAdminNotes(event.target.value)}
                                placeholder="Enter assessment notes"
                                rows="2"
                                value={adminNotes}
                            />
                        </label>
                    </div>

                    <div className="penalty-assessment-actions">
                        <button
                            className="request-cancel-button"
                            onClick={() => {
                                setAmount('');
                                setAdminNotes('');
                                setError('');
                                setNotice('');
                            }}
                            type="button"
                        >
                            Cancel
                        </button>
                        <button className="request-action-button" disabled type="button">Submit for review</button>
                        <button
                            className="penalty-validation-button"
                            disabled={submitting}
                            onClick={() => setError('Disabled: policy, evidence, and return confirmation are required.')}
                            type="button"
                        >
                            Validation
                        </button>
                        <button
                            className="penalty-confirm-button"
                            disabled={submitting || penaltyStatusLabel === 'Paid'}
                            onClick={penaltyStatusLabel === 'Assessed' ? handleResolve : handleAssess}
                            type="button"
                        >
                            {submitting ? 'Saving…' : penaltyStatusLabel === 'Assessed' ? 'Mark paid' : 'Confirmation'}
                        </button>
                    </div>

                    {notice && <p className="request-inline-success" role="status"><Icon name="check" size={16} />{notice}</p>}
                    {error && <p className="request-inline-error" role="alert"><Icon name="alert" size={16} />{error}</p>}
                </section>
            )}
        </div>
    );
};

export default PenaltyManagement;
