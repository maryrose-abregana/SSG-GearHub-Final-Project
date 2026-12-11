import { useState } from 'react';
import Icon from '../../components/Icon';
import projectorIllustration from '../../assets/projector.svg';
import { apiRequest, getApiErrorMessage, isPreviewMode } from '../../api';
import {
    formatRequestDate,
    formatRequestDateTime,
    getRequestStudentName,
    statusClassName,
} from '../../requestHelpers';

const DetailValue = ({ label, value }) => (
    <div className="request-detail-value">
        <span>{label}</span>
        <strong>{value || 'Not provided'}</strong>
    </div>
);

const RequestDetails = ({ request, equipment, token, onBack, onUpdated }) => {
    const [confirmingAction, setConfirmingAction] = useState('');
    const [rejectionReason, setRejectionReason] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    if (!request) {
        return (
            <div className="request-details-page">
                <div className="request-details-heading">
                    <button className="request-back-button" onClick={onBack} type="button">
                        <Icon name="arrowLeft" size={17} /> Back to requests
                    </button>
                    <h1>Request Details</h1>
                </div>
                <div className="admin-load-error" role="alert">
                    This request is no longer available. Return to the request list and select another.
                </div>
            </div>
        );
    }

    const item = equipment.find((entry) => entry.equipmentId === request.equipmentId);
    const equipmentImage = item?.imageUrl
        || (item?.equipmentId === 'EQ-001' || /projector/i.test(item?.name || '')
            ? projectorIllustration
            : '');
    const isPending = String(request.status || '').toLowerCase() === 'pending';
    const stockAvailable = Number(item?.availableStock ?? 0);
    const quantity = Number(request.quantity || 0);
    const hasEnoughStock = stockAvailable >= quantity && quantity > 0;
    const canApprove = isPending && hasEnoughStock;
    const studentName = getRequestStudentName(request);

    const handleAction = async () => {
        const action = confirmingAction;
        if (!action) return;
        setError('');
        setNotice('');

        if (action === 'reject' && rejectionReason.trim().length < 3) {
            setError('Enter a rejection reason with at least 3 characters.');
            return;
        }

        if (action === 'approve' && !canApprove) {
            setError('Approval is unavailable because the requested quantity exceeds available stock.');
            return;
        }

        setSubmitting(true);
        try {
            const updatedRequest = isPreviewMode
                ? {
                    ...request,
                    status: action === 'approve' ? 'Approved' : 'Rejected',
                    rejectionReason: action === 'reject' ? rejectionReason.trim() : null,
                    reviewedAt: new Date().toISOString(),
                }
                : await apiRequest(
                    `/borrowing-requests/${encodeURIComponent(request.requestId)}/${action}`,
                    {
                        method: 'PATCH',
                        token,
                        ...(action === 'reject'
                            ? { body: { rejectionReason: rejectionReason.trim() } }
                            : {}),
                    },
                );

            onUpdated(updatedRequest, action);
            setNotice(action === 'approve'
                ? 'Request approved. Equipment stock has been reserved.'
                : 'Request rejected. The reason has been recorded.');
            setConfirmingAction('');
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
        } finally {
            setSubmitting(false);
        }
    };

    const requestTimeline = [
        { label: 'Request submitted', date: formatRequestDateTime(request.submittedAt), icon: 'requests', done: true },
        { label: 'Pending review', date: request.reviewedAt ? formatRequestDateTime(request.reviewedAt) : 'Awaiting admin approval', icon: 'clock', done: Boolean(request.reviewedAt) || isPending },
        { label: 'Approval / rejection', date: request.reviewedAt ? formatRequestDateTime(request.reviewedAt) : 'Future step', icon: request.status === 'Rejected' ? 'alert' : 'check', done: Boolean(request.reviewedAt) },
        { label: 'Equipment release', date: request.releasedAt ? formatRequestDateTime(request.releasedAt) : 'Future step', icon: 'release', done: Boolean(request.releasedAt) },
        { label: 'Return', date: request.returnedAt ? formatRequestDateTime(request.returnedAt) : 'Future step', icon: 'return', done: Boolean(request.returnedAt) },
    ];

    return (
        <div className="request-details-page">
            <div className="request-details-heading">
                <div>
                    <button className="request-back-button" onClick={onBack} type="button">
                        <Icon name="arrowLeft" size={17} /> Request Management
                    </button>
                    <h1>Request Details</h1>
                    <p>Review the request, equipment, and student information before taking action.</p>
                </div>
                <span className={`admin-status ${statusClassName(request.status)}`}>{request.status}</span>
            </div>

            {isPreviewMode && (
                <p className="admin-data-banner" role="status">
                    Preview mode: approve and reject actions only update sample data.
                </p>
            )}
            {notice && <p className="request-inline-success" role="status"><Icon name="check" size={17} />{notice}</p>}
            {error && <p className="request-inline-error" role="alert"><Icon name="alert" size={17} />{error}</p>}

            <div className="request-details-top-grid">
                <section className="admin-panel request-detail-panel">
                    <div className="admin-panel-header">
                        <h2>Request summary</h2>
                        <span className={`admin-status ${statusClassName(request.status)}`}>{request.status}</span>
                    </div>
                    <div className="request-detail-fields">
                        <DetailValue label="Request ID" value={request.requestId} />
                        <DetailValue label="Submitted" value={formatRequestDateTime(request.submittedAt)} />
                        <DetailValue label="Requester" value={studentName} />
                        <DetailValue label="Equipment" value={`${item?.name || request.equipmentId} · Qty ${quantity}`} />
                        <DetailValue label="Intended borrow date" value={formatRequestDate(request.intendedBorrowingDate, true)} />
                        <DetailValue label="Expected return date" value={formatRequestDate(request.expectedReturnDate, true)} />
                        <DetailValue label="Purpose" value={request.purpose || 'Not provided'} />
                    </div>
                </section>

                <section className="admin-panel request-equipment-panel">
                    <div className="admin-panel-header">
                        <h2>Equipment details</h2>
                        <span>Qty {quantity} requested</span>
                    </div>
                    <div className="request-equipment-content">
                        <div className="request-equipment-image">
                            {equipmentImage
                                ? <img src={equipmentImage} alt={item?.name || 'Projector'} />
                                : <Icon name="equipment" size={39} />}
                        </div>
                        <div className="request-equipment-copy">
                            <h3>{item?.name || request.equipmentId}</h3>
                            <p>{item?.description || 'Equipment description is not available.'}</p>
                            <div className="request-stock-pills">
                                <span>Total {item?.totalStock ?? '—'}</span>
                                <span>Available {item?.availableStock ?? '—'}</span>
                                <span>Reserved {Math.max(0, Number(item?.totalStock || 0) - Number(item?.availableStock || 0))}</span>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <div className="request-details-info-grid">
                <section className="admin-panel request-detail-panel">
                    <div className="admin-panel-header"><h2>Borrowing information</h2></div>
                    <div className="request-detail-fields">
                        <DetailValue label="Borrowing date" value={formatRequestDate(request.intendedBorrowingDate, true)} />
                        <DetailValue label="Return date" value={formatRequestDate(request.expectedReturnDate, true)} />
                        <DetailValue label="Request date" value={formatRequestDate(request.submittedAt, true)} />
                        <DetailValue label="Purpose" value={request.purpose || 'Not provided'} />
                        <DetailValue label="Notes" value={request.inspectionNotes || 'None'} />
                    </div>
                </section>

                <section className="admin-panel request-detail-panel">
                    <div className="admin-panel-header"><h2>Student details</h2></div>
                    <div className="request-detail-fields">
                        <DetailValue label="Student name" value={studentName} />
                        <DetailValue label="Student ID" value={request.studentId || 'Not provided by API'} />
                        <DetailValue label="Account ID" value={request.userId || 'Not provided'} />
                        <DetailValue label="Contact" value={request.contact || 'Not provided by API'} />
                        <DetailValue label="Department" value={request.department || 'Not provided'} />
                        <DetailValue label="Program" value={request.program || 'Not provided'} />
                    </div>
                </section>

                <section className="admin-panel request-timeline-panel">
                    <div className="admin-panel-header"><h2>Request timeline</h2></div>
                    <ol className="request-timeline">
                        {requestTimeline.map((step) => (
                            <li className={step.done ? 'is-complete' : ''} key={step.label}>
                                <span className="request-timeline-icon"><Icon name={step.icon} size={15} /></span>
                                <div><strong>{step.label}</strong><span>{step.date}</span></div>
                            </li>
                        ))}
                    </ol>
                </section>
            </div>

            <div className="request-details-bottom-grid">
                <section className="admin-panel request-actions-panel">
                    <div className="admin-panel-header"><h2>Actions</h2></div>
                    <div className="request-action-cards">
                        <article className="request-action-card approve">
                            <span className="request-action-icon"><Icon name="check" size={18} /></span>
                            <div className="request-action-copy">
                                <strong>Approve request</strong>
                                <p>Confirm the request and reserve the available equipment.</p>
                            </div>
                            <button
                                className="request-action-button approve-button"
                                disabled={!canApprove || submitting}
                                onClick={() => {
                                    setError('');
                                    setConfirmingAction('approve');
                                }}
                                type="button"
                            >
                                Approve
                            </button>
                        </article>

                        <article className="request-action-card reject">
                            <div className="request-rejection-heading">
                                <span className="request-action-icon"><Icon name="alert" size={16} /></span>
                                <strong>Reject request</strong>
                            </div>
                            <p className="request-rejection-description">Provide a clear reason before rejecting this request.</p>
                            <label className="request-rejection-field">
                                <span>Rejection reason <b>*</b></span>
                                <textarea
                                    maxLength="500"
                                    minLength="3"
                                    onChange={(event) => setRejectionReason(event.target.value)}
                                    placeholder="Explain why this request is being rejected"
                                    value={rejectionReason}
                                />
                            </label>
                            <button
                                className="request-action-button reject-button"
                                disabled={!isPending || submitting}
                                onClick={() => {
                                    setError('');
                                    setConfirmingAction('reject');
                                }}
                                type="button"
                            >
                                Reject Request
                            </button>
                        </article>
                    </div>
                    {confirmingAction && (
                        <div className="request-confirmation" role="group" aria-label={`${confirmingAction} confirmation`}>
                            <p>
                                {confirmingAction === 'approve'
                                    ? `Approve ${request.requestId} and reserve ${quantity} item(s)?`
                                    : `Reject ${request.requestId} with the reason entered above?`}
                            </p>
                            <button
                                className={`request-action-button ${confirmingAction === 'approve' ? 'approve-button' : 'reject-button'}`}
                                disabled={submitting}
                                onClick={handleAction}
                                type="button"
                            >
                                {submitting ? 'Saving…' : `Confirm ${confirmingAction}`}
                            </button>
                            <button
                                className="request-cancel-button"
                                disabled={submitting}
                                onClick={() => setConfirmingAction('')}
                                type="button"
                            >
                                Cancel
                            </button>
                        </div>
                    )}
                    {!isPending && (
                        <p className="request-action-footnote">
                            Actions are available only while a request is pending review.
                        </p>
                    )}
                </section>

                <section className="admin-panel request-feedback-panel">
                    <div className="admin-panel-header"><h2>Feedback states</h2></div>
                    <div className="request-feedback-state warning">
                        <span className="specimen-icon error"><Icon name="alert" size={16} /></span>
                        <div><strong>Rejection required reason</strong><p>A rejection reason is required before the request can be closed.</p></div>
                    </div>
                    <div className={`request-feedback-state ${canApprove ? 'success' : 'warning'}`}>
                        <span className={`specimen-icon ${canApprove ? 'success' : 'error'}`}><Icon name={canApprove ? 'check' : 'alert'} size={16} /></span>
                        <div>
                            <strong>{canApprove ? 'Approval validation' : isPending ? 'Approval unavailable' : 'Review complete'}</strong>
                            <p>{!isPending
                                ? `This request is ${String(request.status || '').toLowerCase()}; review actions are closed.`
                                : hasEnoughStock
                                    ? `Quantity ${quantity} is within ${stockAvailable} available unit(s).`
                                    : `Requested quantity ${quantity} exceeds available stock (${stockAvailable}).`}</p>
                        </div>
                    </div>
                    <div className="request-feedback-state neutral">
                        <span className="specimen-icon neutral"><Icon name="clock" size={16} /></span>
                        <div><strong>Confirmation</strong><p>Approve and reject actions require confirmation before the status changes.</p></div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default RequestDetails;
