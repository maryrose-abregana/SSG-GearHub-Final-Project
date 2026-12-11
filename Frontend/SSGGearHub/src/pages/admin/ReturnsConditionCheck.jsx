import { useEffect, useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { apiRequest, getApiErrorMessage, isPreviewMode } from '../../api';
import { formatRequestDate, formatRequestDateTime, getRequestEquipment, getRequestStudentName } from '../../requestHelpers';

const conditionOptions = ['Good', 'Minor Damage', 'Major Damage', 'Missing or Lost'];
const readTimestamp = (value) => {
    const timestamp = Date.parse(value || '');
    return Number.isFinite(timestamp) ? timestamp : 0;
};
const isOverdue = (value) => {
    if (!value) return false;
    const dueDate = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Number.isFinite(dueDate.getTime()) && dueDate < today;
};

const ReturnsConditionCheck = ({ equipment, requests, token, loading = false, loadError = '', onReturnConfirmed, onRefreshRequests }) => {
    const returnRequests = useMemo(() => [...requests]
        .filter((request) => request.status === 'Return Requested')
        .sort((left, right) => readTimestamp(right.returnRequestedAt) - readTimestamp(left.returnRequestedAt)),
    [requests]);
    const [selectedId, setSelectedId] = useState(returnRequests[0]?.requestId || '');
    const [condition, setCondition] = useState('');
    const [inspectionNotes, setInspectionNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const resolvedSelectedId = returnRequests.some((request) => request.requestId === selectedId)
        ? selectedId
        : returnRequests[0]?.requestId || '';
    const selected = returnRequests.find((request) => request.requestId === resolvedSelectedId);
    const item = selected ? getRequestEquipment(selected, equipment) : null;

    useEffect(() => {
        if (resolvedSelectedId === selectedId) return;
        setSelectedId(resolvedSelectedId);
        setCondition('');
        setInspectionNotes('');
        setError('');
        setNotice('');
    }, [resolvedSelectedId, selectedId]);

    const selectRequest = (request) => {
        setSelectedId(request.requestId);
        setCondition('');
        setInspectionNotes('');
        setError('');
        setNotice('');
    };

    const confirmReturn = async () => {
        if (!selected || submitting) return;
        if (selected.status !== 'Return Requested') {
            setError('Only requests with status Return Requested can be confirmed. Refresh the return queue and try again.');
            return;
        }
        if (isPreviewMode || !token) {
            setError('Return confirmation requires a real Admin or SSG Staff session.');
            return;
        }
        if (!condition.trim()) {
            setError('Select a return condition.');
            return;
        }
        if (condition.trim().length > 50) {
            setError('Return condition must be 50 characters or fewer.');
            return;
        }
        if (inspectionNotes.trim().length > 500) {
            setError('Inspection notes must be 500 characters or fewer.');
            return;
        }

        setSubmitting(true);
        setError('');
        setNotice('');

        try {
            const updatedRequest = await apiRequest(
                `/borrowing-requests/${encodeURIComponent(selected.requestId)}/confirm-return`,
                {
                    method: 'PATCH',
                    token,
                    body: {
                        returnCondition: condition.trim(),
                        inspectionNotes: inspectionNotes.trim() || null,
                    },
                },
            );

            onReturnConfirmed?.(updatedRequest);
            setNotice(`${selected.requestId} was confirmed as returned.`);
        } catch (requestError) {
            setError(getApiErrorMessage(requestError));
            if (requestError?.status !== 401 && requestError?.status !== 403) {
                onRefreshRequests?.();
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="returns-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Returns &amp; Condition Check</h1>
                    <p>Confirm physical return and restore equipment stock.</p>
                </div>
                <span className="admin-date-note">Live records</span>
            </div>

            <p className="admin-data-banner" role="status">
                Only requests with status “Return Requested” can be confirmed. The confirmed quantity is restored in full.
            </p>

            {isPreviewMode && <p className="admin-data-banner" role="status">Return confirmation is disabled in sample preview because this workflow requires an authenticated session.</p>}
            {notice && <p className="request-inline-success" role="status"><Icon name="check" size={17} />{notice}</p>}
            {error && <p className="request-inline-error" role="alert"><Icon name="alert" size={17} />{error}</p>}

            <section className="admin-panel return-queue-panel">
                <div className="admin-panel-header">
                    <div>
                        <h2>Return request queue</h2>
                        <span>{returnRequests.length} awaiting physical confirmation</span>
                    </div>
                </div>
                <div className="return-request-list">
                    {returnRequests.map((request) => (
                        <button
                            className={`return-request-card${resolvedSelectedId === request.requestId ? ' is-selected' : ''}`}
                            key={request.requestId}
                            onClick={() => selectRequest(request)}
                            type="button"
                        >
                            <span className="return-request-avatar"><span>{String(getRequestStudentName(request)).charAt(0)}</span></span>
                            <div>
                                <strong>{request.requestId} · {getRequestStudentName(request)}</strong>
                                <p>{getRequestEquipment(request, equipment)?.name || request.equipmentId} · Qty {request.quantity || 1} · Due {formatRequestDate(request.expectedReturnDate, true)}</p>
                                <p>Released {formatRequestDate(request.releasedAt, true)} &middot; Return requested {formatRequestDateTime(request.returnRequestedAt)}</p>
                            </div>
                            <span className="return-request-statuses">
                                <span className="admin-status return-requested">Awaiting Physical Return</span>
                                {isOverdue(request.expectedReturnDate) && <span className="admin-status overdue">Overdue</span>}
                            </span>
                            <span className="return-request-view">View</span>
                        </button>
                    ))}
                    {returnRequests.length === 0 && loading && (
                        <div className="request-empty-row" role="status">Loading return requests…</div>
                    )}
                    {returnRequests.length === 0 && !loading && loadError && (
                        <div className="request-empty-row" role="alert">
                            <strong>Return requests could not be loaded</strong>
                            <span>Check the admin data loading message and retry before treating the queue as empty.</span>
                        </div>
                    )}
                    {returnRequests.length === 0 && !loading && !loadError && (
                        <div className="request-empty-row">
                            <strong>No returns awaiting confirmation</strong>
                            <span>Returned requests are removed from this queue after successful confirmation.</span>
                        </div>
                    )}
                </div>
            </section>

            {selected && (
                <section className="admin-panel condition-check-panel">
                    <div className="admin-panel-header">
                        <div>
                            <h2>Condition check</h2>
                            <span>{selected.requestId} · {getRequestStudentName(selected)}</span>
                        </div>
                        <span className="admin-status return-requested">Awaiting confirmation</span>
                    </div>

                    <div className="selected-return-table">
                        <div><span>Borrower</span><strong>{getRequestStudentName(selected)}</strong>{selected.studentId && <small>Student ID: {selected.studentId}</small>}</div>
                        <div><span>Equipment</span><strong>{item?.name || selected.equipmentId}</strong><small>Equipment ID: {selected.equipmentId}</small></div>
                        <div><span>Quantity</span><strong>{selected.quantity || 1}</strong></div>
                        <div><span>Released</span><strong>{formatRequestDateTime(selected.releasedAt)}</strong></div>
                        <div><span>Due</span><strong>{formatRequestDate(selected.expectedReturnDate, true)}</strong></div>
                        <div><span>Return requested</span><strong>{formatRequestDateTime(selected.returnRequestedAt)}</strong></div>
                        <div><span>Actual return</span><strong>{selected.returnedAt ? formatRequestDateTime(selected.returnedAt) : selected.actualReturnDate ? formatRequestDate(selected.actualReturnDate, true) : 'Awaiting confirmation'}</strong></div>
                    </div>

                    <div className="condition-grid">
                        <div>
                            <span className="condition-field-label">Return condition <b>*</b></span>
                            <div className="condition-options" role="radiogroup" aria-label="Return condition" aria-required="true">
                                {conditionOptions.map((option, index) => (
                                    <button
                                        aria-checked={condition === option}
                                        className={condition === option ? 'is-selected' : ''}
                                        key={option}
                                        onClick={() => setCondition(option)}
                                        onKeyDown={(event) => {
                                            const keyDirections = {
                                                ArrowDown: 1,
                                                ArrowRight: 1,
                                                ArrowLeft: -1,
                                                ArrowUp: -1,
                                            };
                                            let nextIndex;

                                            if (Object.prototype.hasOwnProperty.call(keyDirections, event.key)) {
                                                nextIndex = (index + keyDirections[event.key] + conditionOptions.length) % conditionOptions.length;
                                            } else if (event.key === 'Home') {
                                                nextIndex = 0;
                                            } else if (event.key === 'End') {
                                                nextIndex = conditionOptions.length - 1;
                                            }

                                            if (nextIndex !== undefined) {
                                                event.preventDefault();
                                                setCondition(conditionOptions[nextIndex]);
                                                event.currentTarget.parentElement
                                                    ?.querySelectorAll('[role="radio"]')[nextIndex]
                                                    ?.focus();
                                            }
                                        }}
                                        role="radio"
                                        tabIndex={condition === option || (!condition && index === 0) ? 0 : -1}
                                        type="button"
                                        disabled={submitting}
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <label>
                            <span className="condition-field-label">Inspection notes</span>
                            <textarea
                                maxLength={500}
                                onChange={(event) => setInspectionNotes(event.target.value)}
                                placeholder="Add inspection findings or damage notes."
                                value={inspectionNotes}
                                disabled={submitting}
                            />
                        </label>
                    </div>

                    <div className="condition-submit-row">
                        <p>Confirming the return restores the full requested quantity and records the returned status.</p>
                        <button
                            className="request-action-button confirm-return-button"
                            disabled={submitting || selected.status !== 'Return Requested' || !condition.trim() || isPreviewMode || !token}
                            onClick={confirmReturn}
                            type="button"
                        >
                            {submitting ? 'Confirming…' : 'Confirm Return'}
                        </button>
                    </div>
                </section>
            )}
        </div>
    );
};

export default ReturnsConditionCheck;
