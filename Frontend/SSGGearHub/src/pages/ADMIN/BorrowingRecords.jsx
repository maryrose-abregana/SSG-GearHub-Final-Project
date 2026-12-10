import { useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { apiRequest, getApiErrorMessage, isPreviewMode } from '../../api';
import {
    formatRequestDate,
    formatRequestDateTime,
    getRequestEquipment,
    getRequestStudentName,
    statusClassName,
} from '../../requestHelpers';

const recordStatuses = ['Approved', 'Borrowed', 'Return Requested', 'Returned'];
const tabs = [
    { id: 'all', label: 'All' },
    { id: 'approved', label: 'Approved' },
    { id: 'released', label: 'Released' },
    { id: 'returned', label: 'Returned' },
    { id: 'overdue', label: 'Overdue' },
];

const localDateTimeValue = (value) => {
    const date = value ? new Date(value) : new Date();
    if (Number.isNaN(date.getTime())) return '';
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 16);
};

const createReleaseForm = (request, adminName) => ({
    studentConfirmation: request ? getRequestStudentName(request) : '',
    actualReleasedAt: localDateTimeValue(request?.releasedAt),
    condition: request?.previewReleaseDetails?.condition || 'Good',
    accessories: request?.previewReleaseDetails?.accessories || '',
    releasingAdmin: request?.releasedAt
        ? request.releasedByAdminName || 'Admin details unavailable'
        : adminName,
    notes: request?.previewReleaseDetails?.notes || '',
});

const isOverdue = (request, today) => (
    ['borrowed', 'return requested'].includes(String(request.status || '').toLowerCase())
    && request.expectedReturnDate
    && String(request.expectedReturnDate).slice(0, 10) < today
);

const getRecordStatus = (request, today) => {
    const status = String(request.status || '').toLowerCase();
    if (status === 'approved') return 'Awaiting release';
    if (status === 'return requested') return 'Return pending';
    if (status === 'returned') return 'Completed';
    if (status === 'borrowed') return isOverdue(request, today) ? 'Overdue' : 'Active borrowing';
    return request.status || 'Unknown';
};

const DetailCard = ({ label, value, note }) => (
    <div className="borrowing-summary-card">
        <span>{label}</span>
        <strong>{value}</strong>
        {note && <small>{note}</small>}
    </div>
);

const BorrowingRecords = ({ adminName, equipment, onReleased, requests, token }) => {
    const today = new Date().toISOString().slice(0, 10);
    const borrowingRequests = useMemo(() => requests
        .filter((request) => recordStatuses.includes(request.status))
        .sort((left, right) => new Date(right.submittedAt || 0) - new Date(left.submittedAt || 0)),
    [requests]);
    const initialRequest = borrowingRequests.find((request) => request.status === 'Approved')
        || borrowingRequests[0];
    const [selectedRequestId, setSelectedRequestId] = useState(initialRequest?.requestId || '');
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [releaseForm, setReleaseForm] = useState(() => createReleaseForm(initialRequest, adminName));
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [lastRelease, setLastRelease] = useState(null);

    const selectedRequest = borrowingRequests.find((request) => request.requestId === selectedRequestId);
    const selectedEquipment = selectedRequest
        ? getRequestEquipment(selectedRequest, equipment)
        : undefined;
    const selectedStudentName = selectedRequest ? getRequestStudentName(selectedRequest) : '';
    const selectedQuantity = Number(selectedRequest?.quantity || 0);
    const releaseDetailsReadOnly = !isPreviewMode || selectedRequest?.status !== 'Approved';

    const metricCards = [
        {
            label: 'Pending review',
            value: requests.filter((request) => request.status === 'Pending').length,
            icon: 'requests',
            color: '',
        },
        {
            label: 'Awaiting release',
            value: requests.filter((request) => request.status === 'Approved').length,
            icon: 'release',
            color: 'teal',
        },
        {
            label: 'Currently borrowed',
            value: requests.filter((request) => request.status === 'Borrowed').length,
            icon: 'equipment',
            color: 'blue',
        },
        {
            label: 'Returns pending',
            value: requests.filter((request) => request.status === 'Return Requested').length,
            icon: 'return',
            color: 'gold',
        },
        {
            label: 'Overdue',
            value: borrowingRequests.filter((request) => isOverdue(request, today)).length,
            icon: 'alert',
            color: 'red',
        },
    ];

    const counts = {
        all: borrowingRequests.length,
        approved: borrowingRequests.filter((request) => request.status === 'Approved').length,
        released: borrowingRequests.filter((request) => ['Borrowed', 'Return Requested'].includes(request.status)).length,
        returned: borrowingRequests.filter((request) => request.status === 'Returned').length,
        overdue: borrowingRequests.filter((request) => isOverdue(request, today)).length,
    };

    const visibleRequests = borrowingRequests.filter((request) => {
        const status = String(request.status || '').toLowerCase();
        const matchesTab = activeTab === 'all'
            || (activeTab === 'approved' && status === 'approved')
            || (activeTab === 'released' && ['borrowed', 'return requested'].includes(status))
            || (activeTab === 'returned' && status === 'returned')
            || (activeTab === 'overdue' && isOverdue(request, today));
        const item = getRequestEquipment(request, equipment);
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || [
            request.requestId,
            getRequestStudentName(request),
            item?.name,
            request.equipmentId,
            formatRequestDate(request.intendedBorrowingDate, true),
            formatRequestDate(request.expectedReturnDate, true),
        ].some((value) => String(value || '').toLowerCase().includes(query));
        const matchesDate = !dateFrom
            || String(request.submittedAt || '').slice(0, 10) >= dateFrom;

        return matchesTab && matchesSearch && matchesDate;
    });

    const updateForm = (field) => (event) => {
        setReleaseForm((currentForm) => ({ ...currentForm, [field]: event.target.value }));
    };

    const selectRequest = (request) => {
        setSelectedRequestId(request.requestId);
        setReleaseForm(createReleaseForm(request, adminName));
        setError('');
        setNotice('');
        setLastRelease(null);
    };

    const handleCancel = () => {
        setSelectedRequestId('');
        setError('');
        setNotice('');
        setLastRelease(null);
    };

    const handleRelease = async () => {
        if (!selectedRequest || selectedRequest.status !== 'Approved') return;

        setError('');
        setNotice('');
        setSubmitting(true);

        try {
            const releasedAt = releaseForm.actualReleasedAt
                ? new Date(releaseForm.actualReleasedAt).toISOString()
                : new Date().toISOString();
            const releaseResult = isPreviewMode
                ? {
                    ...selectedRequest,
                    status: 'Borrowed',
                    physicalHandoverRecorded: true,
                    releasedAt,
                    releasedByAdminName: adminName,
                    previewReleaseDetails: {
                        condition: releaseForm.condition,
                        accessories: releaseForm.accessories.trim(),
                        notes: releaseForm.notes.trim(),
                    },
                }
                : await apiRequest(
                    `/borrowing-requests/${encodeURIComponent(selectedRequest.requestId)}/release`,
                    { method: 'PATCH', token },
                );
            const updatedRequest = { ...releaseResult, releasedByAdminName: adminName };

            onReleased(updatedRequest);
            setLastRelease(updatedRequest);
            setNotice(`${selectedRequest.requestId} is now marked as active borrowing.`);
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="borrowing-records-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Borrowing Records / Equipment Release</h1>
                    <p>Review borrowing records and confirm equipment handover.</p>
                </div>
                <span className="admin-date-note">
                    {isPreviewMode ? 'Sample environment' : 'Live records'} · Snapshot as of {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date())}
                </span>
            </div>

            {isPreviewMode ? (
                <p className="admin-data-banner" role="status">
                    Preview mode: releases update sample data only and are not saved.
                </p>
            ) : (
                <p className="admin-data-banner" role="status">
                    The API saves release status, time, and admin. Condition, accessories, and notes are preview-only until supported by the backend.
                </p>
            )}

            {notice && <p className="request-inline-success" role="status"><Icon name="check" size={17} />{notice}</p>}
            {error && <p className="request-inline-error" role="alert"><Icon name="alert" size={17} />{error}</p>}

            <section className="borrowing-metric-grid" aria-label="Borrowing record summary">
                {metricCards.map((metric) => (
                    <article className="admin-metric-card request-metric-card" key={metric.label}>
                        <div className={`admin-metric-icon ${metric.color}`}>
                            <Icon name={metric.icon} size={20} />
                        </div>
                        <div>
                            <div className="admin-metric-label">{metric.label}</div>
                            <div className="admin-metric-value">{metric.value}</div>
                        </div>
                    </article>
                ))}
            </section>

            <section className="admin-panel borrowing-list-panel" aria-label="Borrowing records">
                <div className="borrowing-toolbar">
                    <div className="borrowing-tabs" role="tablist" aria-label="Filter borrowing records">
                        {tabs.map((tab) => (
                            <button
                                aria-selected={activeTab === tab.id}
                                className={`request-tab${activeTab === tab.id ? ' is-active' : ''}`}
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                role="tab"
                                type="button"
                            >
                                {tab.label}<span>{counts[tab.id]}</span>
                            </button>
                        ))}
                    </div>
                    <div className="borrowing-filters">
                        <label className="request-search">
                            <Icon name="search" size={16} />
                            <span className="visually-hidden">Search borrowing records</span>
                            <input
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search ID, borrower, item, or date"
                                type="search"
                                value={search}
                            />
                        </label>
                        <label className="borrowing-date-filter">
                            <span>From</span>
                            <input
                                aria-label="Filter records submitted on or after"
                                onChange={(event) => setDateFrom(event.target.value)}
                                type="date"
                                value={dateFrom}
                            />
                        </label>
                    </div>
                </div>

                <div className="request-table-wrap borrowing-table-wrap">
                    <table className="request-table borrowing-table">
                        <thead>
                            <tr>
                                <th>Equipment</th>
                                <th>Borrower</th>
                                <th>Qty</th>
                                <th>Approval</th>
                                <th>Release</th>
                                <th>Due</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleRequests.map((request) => {
                                const item = getRequestEquipment(request, equipment);
                                const overdue = isOverdue(request, today);
                                const statusLabel = getRecordStatus(request, today);

                                return (
                                    <tr className={selectedRequestId === request.requestId ? 'is-selected' : ''} key={request.requestId}>
                                        <td className="admin-record-equipment-cell">
                                            <strong>{item?.name || request.equipmentId || 'Equipment'}</strong>
                                            <small>{request.equipmentId || 'Equipment ID unavailable'}</small>
                                        </td>
                                        <td>{getRequestStudentName(request)}</td>
                                        <td>{request.quantity || 1}</td>
                                        <td>{request.reviewedAt ? formatRequestDate(request.reviewedAt) : request.status === 'Approved' ? 'Approved' : '—'}</td>
                                        <td>{request.releasedAt ? formatRequestDate(request.releasedAt) : '—'}</td>
                                        <td>{formatRequestDate(request.expectedReturnDate)}</td>
                                        <td>
                                            <span className={`admin-status ${statusClassName(statusLabel)}`}>{statusLabel}</span>
                                            {overdue && statusLabel !== 'Overdue' && (
                                                <span className="admin-status overdue borrowing-overdue-tag">Overdue</span>
                                            )}
                                        </td>
                                        <td>
                                            <button
                                                className={request.status === 'Approved' ? 'request-action-button borrowing-release-button' : 'request-view-button'}
                                                onClick={() => selectRequest(request)}
                                                type="button"
                                            >
                                                {request.status === 'Approved' ? 'Record release' : 'View'}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {visibleRequests.length === 0 && (
                                <tr>
                                    <td colSpan="8">
                                        <div className="request-empty-row">
                                            <strong>No borrowing records found</strong>
                                            <span>Try another status, search term, or submitted date.</span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="request-pagination">
                    <span>Showing {visibleRequests.length} of {borrowingRequests.length} records</span>
                </div>
            </section>

            <section className="admin-panel borrowing-release-panel">
                <div className="admin-panel-header">
                    <div>
                        <h2>Release record</h2>
                        <span>Confirm the equipment handover for the selected borrowing record.</span>
                    </div>
                    {selectedRequest && (
                        <span
                            aria-label={`Request ID ${selectedRequest.requestId}`}
                            className="borrowing-record-badge"
                            title={`Request ID: ${selectedRequest.requestId}`}
                        >
                            {selectedRequest.requestId}
                        </span>
                    )}
                </div>

                {!selectedRequest ? (
                    <div className="borrowing-empty-release">
                        Select a borrowing record above to review its release details.
                    </div>
                ) : (
                    <>
                        <div className="borrowing-release-summary">
                            <DetailCard
                                label="Record"
                                value={selectedRequest.requestId}
                                note={`${selectedEquipment?.name || selectedRequest.equipmentId} · Qty ${selectedQuantity}`}
                            />
                            <DetailCard
                                label="Release window"
                                value={formatRequestDate(selectedRequest.intendedBorrowingDate, true)}
                                note={`Due ${formatRequestDate(selectedRequest.expectedReturnDate, true)}`}
                            />
                            <DetailCard
                                label="Current state"
                                value={getRecordStatus(selectedRequest, today)}
                                note={selectedRequest.releasedAt ? `Released ${formatRequestDateTime(selectedRequest.releasedAt)}` : 'Reserved stock remains unchanged until return.'}
                            />
                        </div>

                        <div className="borrowing-form-grid">
                            <label className="borrowing-field">
                                <span>Student confirmation</span>
                                <input readOnly value={selectedStudentName} />
                            </label>
                            <label className="borrowing-field">
                                <span>Qty</span>
                                <input readOnly value={selectedQuantity} />
                            </label>
                            <label className="borrowing-field">
                                <span>Actual released</span>
                                <input
                                    onChange={updateForm('actualReleasedAt')}
                                    readOnly={releaseDetailsReadOnly}
                                    type="datetime-local"
                                    value={releaseForm.actualReleasedAt}
                                />
                            </label>
                            <label className="borrowing-field">
                                <span>Condition at release</span>
                                <select
                                    disabled={releaseDetailsReadOnly}
                                    onChange={updateForm('condition')}
                                    value={releaseForm.condition}
                                >
                                    <option>Good</option>
                                    <option>Needs attention</option>
                                    <option>Damaged</option>
                                </select>
                            </label>
                            <label className="borrowing-field">
                                <span>Accessories</span>
                                <input
                                    onChange={updateForm('accessories')}
                                    placeholder="List accessories handed over"
                                    readOnly={releaseDetailsReadOnly}
                                    value={releaseForm.accessories}
                                />
                            </label>
                            <label className="borrowing-field">
                                <span>Releasing admin</span>
                                <input readOnly value={adminName} />
                            </label>
                            <label className="borrowing-field borrowing-notes-field">
                                <span>Notes</span>
                                <textarea
                                    onChange={updateForm('notes')}
                                    placeholder="Add release notes"
                                    readOnly={releaseDetailsReadOnly}
                                    rows="3"
                                    value={releaseForm.notes}
                                />
                            </label>
                        </div>

                        <div className="borrowing-release-footnote">
                            <Icon name="alert" size={15} />
                            <span>Release moves reserved equipment to active borrowing; available stock does not change until the equipment is returned.</span>
                        </div>

                        <div className="borrowing-release-actions">
                            <button className="request-cancel-button" onClick={handleCancel} type="button">
                                Cancel
                            </button>
                            <button
                                className="request-action-button borrowing-confirm-button"
                                disabled={selectedRequest.status !== 'Approved' || submitting}
                                onClick={handleRelease}
                                type="button"
                            >
                                {submitting ? 'Recording…' : 'Confirm release'}
                            </button>
                        </div>
                    </>
                )}
            </section>

            {lastRelease && (
                <section className="admin-panel borrowing-confirmation-panel" aria-label="Release confirmation">
                    <div className="admin-panel-header">
                        <h2>Release confirmation</h2>
                        <span className="admin-status resolved"><Icon name="check" size={14} />Success</span>
                    </div>
                    <div className="borrowing-confirmation-grid">
                        <DetailCard label="Record ID" value={lastRelease.requestId} />
                        <DetailCard label="Status" value="Active borrowing" />
                        <DetailCard label="Released by" value={adminName} />
                        <DetailCard label="Released at" value={formatRequestDateTime(lastRelease.releasedAt)} />
                        {lastRelease.previewReleaseDetails && (
                            <>
                                <DetailCard label="Condition" value={lastRelease.previewReleaseDetails.condition} />
                                <DetailCard label="Accessories" value={lastRelease.previewReleaseDetails.accessories || 'None recorded'} />
                                <DetailCard label="Notes" value={lastRelease.previewReleaseDetails.notes || 'None'} />
                            </>
                        )}
                    </div>
                    <div className="borrowing-release-footnote">
                        <Icon name="check" size={15} />
                        <span>Inventory impact: Reserved → Borrowed. Available stock remains unchanged.</span>
                    </div>
                </section>
            )}
        </div>
    );
};

export default BorrowingRecords;
