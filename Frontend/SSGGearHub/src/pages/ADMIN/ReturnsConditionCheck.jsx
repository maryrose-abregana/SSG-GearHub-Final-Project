import { useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { getRequestEquipment, getRequestStudentName, formatRequestDate } from '../../requestHelpers';

const ReturnsConditionCheck = ({ equipment, requests }) => {
    const returnRequests = useMemo(() => requests
        .filter((request) => ['Return Requested', 'Borrowed', 'Returned'].includes(request.status))
        .sort((left, right) => new Date(right.submittedAt || 0) - new Date(left.submittedAt || 0)),
    [requests]);
    const initial = returnRequests.find((request) => request.status === 'Return Requested') || returnRequests[0];
    const [selectedId, setSelectedId] = useState(initial?.requestId || '');
    const [condition, setCondition] = useState('Good');
    const [receivedQuantity, setReceivedQuantity] = useState(initial ? String(initial.quantity || 1) : '1');
    const [accessoriesResolved, setAccessoriesResolved] = useState(false);
    const [inspectionNotes, setInspectionNotes] = useState('');
    const [confirming, setConfirming] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    const [inspectionSubmitted, setInspectionSubmitted] = useState(false);
    const [evidenceConfirmed, setEvidenceConfirmed] = useState(false);
    const [notice, setNotice] = useState('');

    const selected = returnRequests.find((request) => request.requestId === selectedId);
    const item = selected ? getRequestEquipment(selected, equipment) : null;

    const selectReturn = (request) => {
        setSelectedId(request.requestId);
        setCondition('Good');
        setReceivedQuantity(String(request.quantity || 1));
        setAccessoriesResolved(false);
        setInspectionNotes('');
        setConfirming(false);
        setConfirmed(false);
        setInspectionSubmitted(false);
        setEvidenceConfirmed(false);
        setNotice('');
    };

    const canSubmit = Boolean(selected) && Number(receivedQuantity) > 0
        && Number(receivedQuantity) <= Number(selected.quantity || 0);

    const confirmReturn = () => {
        setConfirmed(true);
        setConfirming(false);
        setNotice('Return confirmation recorded in preview mode.');
    };

    const submitInspection = () => {
        if (!canSubmit) return;
        setInspectionSubmitted(true);
        setNotice('Return inspection submitted in preview mode.');
    };

    return (
        <div className="returns-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Returns &amp; Condition Check</h1>
                    <p>Sample environment · Snapshot as of {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date())}</p>
                </div>
            </div>

            <p className="admin-data-banner" role="status">
                Preview mode: condition checks update only for this screen and are not saved.
            </p>

            <section className="admin-panel return-queue-panel">
                <div className="return-queue-heading">
                    <div>
                        <h2>Return request queue</h2>
                        <p>All returns, pending physical receipt and completed inspections.</p>
                    </div>
                    <span>Status: awaiting physical return</span>
                </div>
                <div className="return-request-list">
                    {returnRequests.map((request) => (
                        <button
                            className={`return-request-card${selectedId === request.requestId ? ' is-selected' : ''}`}
                            key={request.requestId}
                            onClick={() => selectReturn(request)}
                            type="button"
                        >
                            <span className={`return-request-avatar ${request.status === 'Returned' ? 'returned' : ''}`}>
                                {request.status === 'Returned' ? <Icon name="check" size={17} /> : <span>{String(getRequestStudentName(request)).charAt(0)}</span>}
                            </span>
                            <div>
                                <strong>{request.requestId} · RET-2026-013 · {getRequestStudentName(request)} <small>{request.status}</small></strong>
                                <p>{getRequestEquipment(request, equipment)?.name || 'Equipment'} · Qty {request.quantity || 1} · Due {formatRequestDate(request.expectedReturnDate, true)} ·
                                    {' '}{request.status === 'Returned' ? 'Returned and inspected' : 'Return requested'}</p>
                            </div>
                            <span className={`admin-status ${request.status === 'Returned' ? 'returned' : 'return-requested'}`}>
                                {request.status === 'Returned' ? 'Completed' : 'Overdue'}
                            </span>
                            <span className="return-request-view">View</span>
                        </button>
                    ))}
                </div>
            </section>

            {selected && (
                <>
                    <section className="admin-panel selected-return-panel">
                        <div className="selected-return-heading">
                            <div>
                                <h2>Selected return</h2>
                                <p>{selected.requestId} · {getRequestStudentName(selected)}</p>
                            </div>
                            <div>
                                <span>Status: awaiting physical return</span>
                                <strong>Overdue</strong>
                            </div>
                        </div>
                        <div className="selected-return-table">
                            <div><span>Borrower</span><strong>{getRequestStudentName(selected)}</strong></div>
                            <div><span>Equipment</span><strong>{item?.name || getRequestEquipment(selected, equipment)?.name || selected.equipmentId}</strong></div>
                            <div><span>Quantity</span><strong>{selected.quantity || 1}</strong></div>
                            <div><span>Released</span><strong>{formatRequestDate(selected.releasedAt, true)}</strong></div>
                            <div><span>Due</span><strong>{formatRequestDate(selected.expectedReturnDate, true)}</strong></div>
                            <div><span>Return requested</span><strong>{formatRequestDate(selected.submittedAt, true)}</strong></div>
                            <div><span>Actual return date</span><strong>{formatRequestDate(selected.actualReturnDate, true)}</strong></div>
                        </div>
                    </section>

                    <section className="admin-panel condition-check-panel">
                        <div className="condition-heading">
                            <div>
                                <h2>Condition check</h2>
                                <p>Inspection not started · awaiting physical receipt</p>
                            </div>
                            <span>Inspection: Not Started</span>
                        </div>
                        <div className="condition-grid">
                            <div>
                                <span className="condition-field-label">Condition of release</span>
                                <div className="condition-readonly">Good</div>
                            </div>
                            <div>
                                <span className="condition-field-label">Current condition <b>*</b> – not assessed</span>
                                <div className="condition-options" role="radiogroup" aria-label="Current condition">
                                    {['Good', 'Minor Damage', 'Major Damage', 'Missing or Lost'].map((option) => (
                                        <button
                                            className={condition === option ? 'is-selected' : ''}
                                            key={option}
                                            onClick={() => setCondition(option)}
                                            type="button"
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <label>
                                <span className="condition-field-label">Inspection notes</span>
                                <textarea
                                    onChange={(event) => setInspectionNotes(event.target.value)}
                                    placeholder="Add inspection findings, damage notes, or missing accessories here."
                                    value={inspectionNotes}
                                />
                            </label>
                            <label>
                                <span className="condition-field-label">Received quantity</span>
                                <input
                                    min="0"
                                    max={selected.quantity || 1}
                                    onChange={(event) => setReceivedQuantity(event.target.value)}
                                    type="number"
                                    value={receivedQuantity}
                                />
                            </label>
                            <label className="condition-checkbox">
                                <input
                                    checked={accessoriesResolved}
                                    onChange={(event) => setAccessoriesResolved(event.target.checked)}
                                    type="checkbox"
                                />
                                <span>Accessories resolved</span>
                            </label>
                            <div>
                                <span className="condition-field-label">Actual return date / time</span>
                                <div className="condition-readonly">—</div>
                            </div>
                        </div>

                        <label className="evidence-checkbox">
                            <input
                                checked={evidenceConfirmed}
                                onChange={(event) => setEvidenceConfirmed(event.target.checked)}
                                type="checkbox"
                            />
                            <span>Admin confirms physical receipt before inspection submission</span>
                            <button
                                onClick={() => setNotice('Photo evidence added in preview mode.')}
                                type="button"
                            >
                                Add photo evidence
                            </button>
                        </label>

                        <div className="condition-submit-row">
                            <p>Submit: Return inspection first. Confirm Return only after receipt and inspection are complete.</p>
                            <div>
                                <button
                                    className="request-cancel-button"
                                    disabled={!canSubmit || !evidenceConfirmed}
                                    onClick={submitInspection}
                                    type="button"
                                >
                                    Submit Return Inspection
                                </button>
                                <button
                                    className="request-action-button confirm-return-button"
                                    disabled={!canSubmit || !inspectionSubmitted}
                                    onClick={() => setConfirming(true)}
                                    type="button"
                                >
                                    Confirm Return
                                </button>
                            </div>
                        </div>
                    </section>

                    {confirming && (
                        <section className="admin-panel confirm-return-dialog" role="dialog" aria-modal="true">
                            <h2>Confirm return</h2>
                            <p>This action records the return and sends a notification to the borrower. Physical review remains a separate step.</p>
                            <div className="confirm-return-checklist">
                                <label><input type="checkbox" checked disabled /><span>Physical receipt confirmed</span></label>
                                <label><input type="checkbox" checked disabled /><span>Inspection submitted</span></label>
                                <label><input type="checkbox" checked readOnly /><span>Notify borrower on confirmation</span></label>
                            </div>
                            <div className="confirm-return-items">
                                <strong>Good</strong><span>Restores available quantity</span>
                                <strong>Minor Damage</strong><span>Moves to repair / unavailable</span>
                                <strong>Major Damage</strong><span>Decreases separately with policy</span>
                                <strong>Missing or Lost</strong><span>Decreases separately with policy</span>
                            </div>
                            <div className="confirm-return-actions">
                                <button className="request-cancel-button" onClick={() => setConfirming(false)} type="button">Cancel</button>
                                <button className="request-action-button" onClick={confirmReturn} type="button">Confirm</button>
                            </div>
                        </section>
                    )}

                    {confirmed && (
                        <div className="request-inline-success" role="status">
                            <Icon name="check" size={17} /> {notice}
                        </div>
                    )}
                    {!confirmed && notice && (
                        <div className="request-inline-success" role="status">
                            <Icon name="check" size={17} /> {notice}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ReturnsConditionCheck;
