import { useEffect, useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { apiRequest, getApiErrorMessage, isPreviewMode } from '../../api';
import {
    formatRequestDate,
    formatRequestDateTime,
    getRequestStudentName,
    statusClassName,
} from '../../requestHelpers';

const pageSize = 8;

const getAverageRating = (feedback) => {
    const experienceRating = Number(feedback.borrowingExperienceRating ?? feedback.rating ?? 0);
    const equipmentRating = Number(feedback.equipmentRating ?? feedback.rating ?? 0);
    const ratings = [experienceRating, equipmentRating].filter((rating) => rating > 0);
    return ratings.length
        ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length
        : 0;
};

const StarRating = ({ value }) => (
    <span className="feedback-stars" aria-label={`${value.toFixed(1)} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
            <span
                className={`feedback-star${value >= star ? ' is-filled' : value >= star - 0.5 ? ' is-half' : ''}`}
                key={star}
                aria-hidden="true"
            >
                ★
            </span>
        ))}
    </span>
);

const FeedbackManagement = ({
    equipment,
    feedback,
    onFeedbackUpdated,
    requests,
    token,
}) => {
    const enrichedFeedback = useMemo(() => feedback.map((entry) => {
        const request = requests.find((item) => item.requestId === entry.requestId);
        const item = equipment.find((equipmentItem) => (
            equipmentItem.equipmentId === (entry.equipmentId || request?.equipmentId)
        ));
        const feedbackId = String(entry.feedbackId || '');

        return {
            ...entry,
            request,
            equipmentItem: item,
            studentName: entry.studentName || (request ? getRequestStudentName(request) : 'Student details unavailable'),
            studentId: entry.studentId || request?.studentId || 'Student ID unavailable',
            equipmentName: entry.equipmentName || item?.name || 'Equipment details unavailable',
            displayId: isPreviewMode && entry.displayId
                ? entry.displayId
                : feedbackId.startsWith('FB-')
                    ? feedbackId
                    : feedbackId
                        ? `Feedback ${feedbackId.replace(/-/g, '').slice(0, 8).toUpperCase()}`
                        : 'Feedback ID unavailable',
            statusLabel: entry.status === 'Pending'
                ? 'New'
                : entry.status === 'Reviewed'
                    ? 'Reviewed'
                    : 'Unknown',
            statusClass: entry.status === 'Pending'
                ? statusClassName('Pending')
                : entry.status === 'Reviewed'
                    ? statusClassName('Reviewed')
                    : 'unknown',
            averageRating: getAverageRating(entry),
        };
    }), [equipment, feedback, requests]);

    const firstFeedback = enrichedFeedback.find((entry) => entry.status === 'Pending')
        || enrichedFeedback[0];
    const [selectedFeedbackId, setSelectedFeedbackId] = useState(firstFeedback?.feedbackId || '');
    const [activeStatus, setActiveStatus] = useState('All');
    const [equipmentFilter, setEquipmentFilter] = useState('All equipment');
    const [search, setSearch] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [adminNotes, setAdminNotes] = useState(firstFeedback?.adminNotes || '');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const selectedFeedback = enrichedFeedback.find((entry) => entry.feedbackId === selectedFeedbackId);
    const equipmentOptions = [...new Set(enrichedFeedback.map((entry) => entry.equipmentName))];
    const pendingCount = enrichedFeedback.filter((entry) => entry.status === 'Pending').length;
    const reviewedCount = enrichedFeedback.filter((entry) => entry.status === 'Reviewed').length;
    const averageRating = enrichedFeedback.length
        ? enrichedFeedback.reduce((sum, entry) => sum + entry.averageRating, 0) / enrichedFeedback.length
        : 0;

    const metrics = [
        { label: 'Total feedback', value: enrichedFeedback.length, icon: 'feedback', color: '' },
        { label: 'Average rating', value: averageRating ? averageRating.toFixed(1) : '—', icon: 'star', color: 'gold' },
        { label: 'New feedback', value: pendingCount, icon: 'email', color: 'blue' },
        { label: 'Reviewed', value: reviewedCount, icon: 'check', color: 'green' },
    ];

    const filteredFeedback = enrichedFeedback.filter((entry) => {
        const matchesStatus = activeStatus === 'All' || entry.status === activeStatus;
        const matchesEquipment = equipmentFilter === 'All equipment' || entry.equipmentName === equipmentFilter;
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || [
            entry.displayId,
            entry.feedbackId,
            entry.studentName,
            entry.studentId,
            entry.equipmentName,
            entry.requestId,
        ].some((value) => String(value || '').toLowerCase().includes(query));
        const submittedDate = String(entry.createdAt || '').slice(0, 10);
        const matchesDateFrom = !dateFrom || submittedDate >= dateFrom;
        const matchesDateTo = !dateTo || submittedDate <= dateTo;

        return matchesStatus && matchesEquipment && matchesSearch && matchesDateFrom && matchesDateTo;
    });

    const pageCount = Math.max(1, Math.ceil(filteredFeedback.length / pageSize));
    const visibleFeedback = filteredFeedback.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    useEffect(() => {
        setCurrentPage((page) => Math.min(page, pageCount));
    }, [pageCount]);

    const selectFeedback = (entry) => {
        setSelectedFeedbackId(entry.feedbackId);
        setAdminNotes(entry.adminNotes || '');
        setError('');
        setNotice('');
    };

    const handleSaveNotes = () => {
        if (!selectedFeedback) return;
        onFeedbackUpdated({ ...selectedFeedback, adminNotes });
        setNotice('Admin notes saved in this preview session.');
        setError('');
    };

    const handleMarkReviewed = async () => {
        if (!selectedFeedback || selectedFeedback.status !== 'Pending') return;
        setSaving(true);
        setError('');
        setNotice('');

        try {
            const reviewResult = isPreviewMode
                ? {
                    ...selectedFeedback,
                    status: 'Reviewed',
                    reviewedAt: new Date().toISOString(),
                }
                : await apiRequest(
                    `/feedback/${encodeURIComponent(selectedFeedback.feedbackId)}/review`,
                    { method: 'PATCH', token },
                );
            const updatedFeedback = {
                ...selectedFeedback,
                ...reviewResult,
                adminNotes: selectedFeedback.adminNotes || '',
            };

            onFeedbackUpdated(updatedFeedback);
            setNotice(isPreviewMode
                ? 'Feedback marked as reviewed in this preview session.'
                : 'Feedback marked as reviewed.');
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
        } finally {
            setSaving(false);
        }
    };

    const updateFilter = (setter) => (event) => {
        setter(event.target.value);
        setCurrentPage(1);
    };

    return (
        <div className="feedback-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Feedback Management</h1>
                    <p>Review student feedback and keep track of their equipment experience.</p>
                </div>
                <span className="admin-date-note">
                    {isPreviewMode ? 'Sample environment' : 'Live records'} · Snapshot as of {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date())}
                </span>
            </div>

            {isPreviewMode ? (
                <p className="admin-data-banner" role="status">
                    Preview mode: review and notes changes are sample-only and are not saved.
                </p>
            ) : (
                <p className="admin-data-banner" role="status">
                    Feedback review is saved to the API. Admin notes are not supported by the current backend.
                </p>
            )}

            {notice && <p className="request-inline-success" role="status"><Icon name="check" size={17} />{notice}</p>}
            {error && <p className="request-inline-error" role="alert"><Icon name="alert" size={17} />{error}</p>}

            <section className="feedback-metric-grid" aria-label="Feedback summary">
                {metrics.map((metric) => (
                    <article className="admin-metric-card request-metric-card" key={metric.label}>
                        <div className={`admin-metric-icon ${metric.color}`}>
                            <Icon name={metric.icon} size={20} />
                        </div>
                        <div className="feedback-metric-copy">
                            <div className="admin-metric-label">{metric.label}</div>
                            <div className="admin-metric-value">
                                {metric.value}
                                {metric.label === 'Average rating' && averageRating > 0 && (
                                    <StarRating value={averageRating} />
                                )}
                            </div>
                        </div>
                    </article>
                ))}
            </section>

            <div className="feedback-content-grid">
                <section className="admin-panel feedback-list-panel" aria-label="Student feedback">
                    <div className="feedback-filter-toolbar">
                        <label className="request-search feedback-search">
                            <Icon name="search" size={16} />
                            <span className="visually-hidden">Search by student, equipment, or feedback ID</span>
                            <input
                                onChange={updateFilter(setSearch)}
                                placeholder="Search by student name, equipment, or ID..."
                                type="search"
                                value={search}
                            />
                        </label>
                        <label className="feedback-select-filter">
                            <span className="visually-hidden">Filter by equipment</span>
                            <select onChange={updateFilter(setEquipmentFilter)} value={equipmentFilter}>
                                <option>All equipment</option>
                                {equipmentOptions.map((name) => <option key={name}>{name}</option>)}
                            </select>
                        </label>
                        <label className="feedback-select-filter">
                            <span className="visually-hidden">Filter by status</span>
                            <select onChange={updateFilter(setActiveStatus)} value={activeStatus}>
                                <option>All</option>
                                <option>Pending</option>
                                <option>Reviewed</option>
                            </select>
                        </label>
                        <div className="feedback-date-filters">
                            <label>
                                <span className="visually-hidden">Submitted from</span>
                                <input aria-label="Submitted from" onChange={updateFilter(setDateFrom)} type="date" value={dateFrom} />
                            </label>
                            <span aria-hidden="true">–</span>
                            <label>
                                <span className="visually-hidden">Submitted through</span>
                                <input aria-label="Submitted through" onChange={updateFilter(setDateTo)} type="date" value={dateTo} />
                            </label>
                        </div>
                    </div>

                    <div className="request-table-wrap feedback-table-wrap">
                        <table className="request-table feedback-table">
                            <thead>
                                <tr>
                                    <th>Feedback ID</th>
                                    <th>Student</th>
                                    <th>Equipment</th>
                                    <th>Borrowing ID</th>
                                    <th>Rating</th>
                                    <th>Date submitted</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleFeedback.map((entry) => (
                                    <tr
                                        className={entry.feedbackId === selectedFeedbackId ? 'is-selected' : ''}
                                        key={entry.feedbackId}
                                    >
                                        <td>
                                            <button
                                                aria-label={`Feedback ID ${entry.feedbackId || 'unavailable'}`}
                                                className="feedback-id-button"
                                                onClick={() => selectFeedback(entry)}
                                                title={entry.feedbackId || 'Feedback ID unavailable'}
                                                type="button"
                                            >
                                                {entry.displayId}
                                            </button>
                                        </td>
                                        <td>
                                            <strong>{entry.studentName}</strong>
                                            <small>{entry.studentId}</small>
                                        </td>
                                        <td>{entry.equipmentName}</td>
                                        <td>{entry.requestId || 'Not provided'}</td>
                                        <td>
                                            <div className="feedback-rating-cell">
                                                <StarRating value={entry.averageRating} />
                                                <span>{entry.averageRating.toFixed(1)}</span>
                                            </div>
                                        </td>
                                        <td>
                                            {formatRequestDate(entry.createdAt, true)}
                                            <small>{formatRequestDateTime(entry.createdAt).split(', ').slice(-1)[0]}</small>
                                        </td>
                                    </tr>
                                ))}
                                {visibleFeedback.length === 0 && (
                                    <tr>
                                        <td colSpan="6">
                                            <div className="request-empty-row">
                                                <strong>No feedback found</strong>
                                                <span>Try changing the search or filters.</span>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="feedback-pagination">
                        <span>
                            Showing {filteredFeedback.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredFeedback.length)} of {filteredFeedback.length} feedback
                        </span>
                        <div>
                            <button
                                aria-label="Previous feedback page"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((page) => page - 1)}
                                type="button"
                            >
                                ‹
                            </button>
                            {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
                                <button
                                    aria-current={currentPage === page ? 'page' : undefined}
                                    className={currentPage === page ? 'is-current' : ''}
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    type="button"
                                >
                                    {page}
                                </button>
                            ))}
                            <button
                                aria-label="Next feedback page"
                                disabled={currentPage === pageCount}
                                onClick={() => setCurrentPage((page) => page + 1)}
                                type="button"
                            >
                                ›
                            </button>
                        </div>
                    </div>
                </section>

                <aside className="admin-panel feedback-details-panel" aria-label="Feedback details">
                    {selectedFeedback ? (
                        <>
                            <div className="feedback-details-header">
                                <h2>Feedback Details</h2>
                                <button
                                    aria-label="Close feedback details"
                                    className="feedback-close-button"
                                    onClick={() => {
                                        setSelectedFeedbackId('');
                                        setError('');
                                        setNotice('');
                                    }}
                                    type="button"
                                >
                                    ×
                                </button>
                            </div>
                            <div className="feedback-student">
                                <span className="feedback-avatar"><Icon name="user" size={19} /></span>
                                <div>
                                    <strong>{selectedFeedback.studentName}</strong>
                                    <small>{selectedFeedback.studentId}</small>
                                </div>
                                <span className={`admin-status ${selectedFeedback.statusClass}`}>
                                    {selectedFeedback.statusLabel}
                                </span>
                            </div>
                            <div className="feedback-detail-rating">
                                <StarRating value={selectedFeedback.averageRating} />
                                <strong>{selectedFeedback.averageRating.toFixed(1)}</strong>
                            </div>
                            <dl className="feedback-detail-list">
                                <div><dt>Equipment</dt><dd>{selectedFeedback.equipmentName}</dd></div>
                                <div><dt>Borrowing ID</dt><dd>{selectedFeedback.requestId || 'Not provided'}</dd></div>
                                <div><dt>Date submitted</dt><dd>{formatRequestDateTime(selectedFeedback.createdAt)}</dd></div>
                            </dl>
                            <section className="feedback-comment">
                                <h3>Student comment</h3>
                                <p>{selectedFeedback.comments || 'No comment was provided.'}</p>
                            </section>
                            <label className="feedback-notes-field">
                                <span>Admin notes</span>
                                <textarea
                                    onChange={(event) => setAdminNotes(event.target.value)}
                                    placeholder={isPreviewMode ? 'Add notes...' : 'Admin notes are not supported by the API'}
                                    readOnly={!isPreviewMode}
                                    rows="3"
                                    value={adminNotes}
                                />
                            </label>
                            <div className="feedback-detail-actions">
                                <button
                                    className="feedback-review-button"
                                    disabled={selectedFeedback.status !== 'Pending' || saving}
                                    onClick={handleMarkReviewed}
                                    type="button"
                                >
                                    {saving ? 'Saving…' : 'Mark as Reviewed'}
                                </button>
                                <button
                                    className="feedback-save-button"
                                    disabled={!isPreviewMode}
                                    onClick={handleSaveNotes}
                                    type="button"
                                >
                                    Save
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="feedback-no-selection">
                            <Icon name="feedback" size={26} />
                            <strong>Select feedback to review</strong>
                            <span>Choose an entry from the list to see its details.</span>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
};

export default FeedbackManagement;
