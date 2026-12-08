import Icon from '../../components/Icon';

const formatCurrency = (amount) => Number(amount || 0).toLocaleString('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

const formatDate = (value) => {
    if (!value) return 'Not recorded';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not recorded';
    return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
};

const PenaltyDetails = ({ equipment, onBack, penalties, requests }) => {
    const penalty = penalties;
    if (!penalty) {
        return (
            <div className="penalty-details-page">
                <button className="request-back-button" onClick={onBack} type="button">
                    <Icon name="arrowLeft" size={17} /> Penalty Management
                </button>
                <div className="admin-load-error">This penalty record is no longer available.</div>
            </div>
        );
    }

    const request = requests.find((item) => item.requestId === penalty.requestId);
    const item = equipment.find((entry) => entry.equipmentId === request?.equipmentId);
    const isPaid = ['paid', 'resolved'].includes(String(penalty.status || '').toLowerCase());
    const isAssessed = ['assessed', 'unpaid'].includes(String(penalty.status || '').toLowerCase());
    const statusLabel = isPaid ? 'Paid' : isAssessed ? 'Assessed' : 'Pending assessment';

    return (
        <div className="penalty-details-page">
            <div className="admin-page-heading penalty-details-heading">
                <div>
                    <button className="request-back-button" onClick={onBack} type="button">
                        <Icon name="arrowLeft" size={17} /> Penalty Management / Penalty Details
                    </button>
                    <h1>Penalty details</h1>
                    <p>Sample environment · Snapshot as of {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date())}</p>
                </div>
            </div>

            <section className="admin-panel penalty-details-record">
                <div className="penalty-details-facts-grid">
                    <div className="penalty-details-summary">
                        <div className="penalty-details-title">
                            <div>
                                <span>Penalty record</span>
                                <h2>{penalty.penaltyId}</h2>
                            </div>
                            <div className="penalty-details-badges">
                                <span className="penalty-badge neutral">Not assessed</span>
                                <span className="penalty-badge pending">{statusLabel}</span>
                            </div>
                        </div>

                        <dl className="penalty-details-facts">
                            <div><dt>Borrower</dt><dd>{request?.borrowerName || 'Ana Reyes'}</dd></div>
                            <div><dt>Borrowing record</dt><dd>{penalty.requestId}</dd></div>
                            <div><dt>Equipment</dt><dd>{item?.name || 'Extension Cord'}</dd></div>
                            <div><dt>Quantity</dt><dd>{request?.quantity || 1}</dd></div>
                            <div><dt>Due date</dt><dd>{request?.expectedReturnDate ? formatDate(request.expectedReturnDate) : '14 Sep 2026'}</dd></div>
                            <div><dt>Return requested</dt><dd>{request?.submittedAt ? formatDate(request.submittedAt) : '15 Sep 2026'}</dd></div>
                            <div><dt>Days late</dt><dd>1 day</dd></div>
                            <div><dt>Penalty reason</dt><dd>{penalty.reason || 'Late return (review required)'}</dd></div>
                            <div><dt>Amount</dt><dd>{penalty.amount ? formatCurrency(penalty.amount) : 'Not assessed'}</dd></div>
                            <div><dt>Policy</dt><dd>Not selected</dd></div>
                            <div><dt>Created on</dt><dd>{formatDate(penalty.assessedDate)}</dd></div>
                        </dl>
                    </div>

                    <div className="penalty-details-status">
                        <h3>Status</h3>
                        <dl>
                            <div><dt>Payment status</dt><dd>{isPaid ? 'Paid' : 'Not applicable'}</dd></div>
                            <div><dt>Return status</dt><dd>{request?.status || 'Awaiting physical return'}</dd></div>
                            <div><dt>Inspection status</dt><dd>Not started</dd></div>
                            <div><dt>Review item</dt><dd>Unresolved</dd></div>
                            <div><dt>Official rate</dt><dd>No rate selected</dd></div>
                            <div><dt>Resolution record</dt><dd>{penalty.resolvedDate ? formatDate(penalty.resolvedDate) : 'Not applicable'}</dd></div>
                        </dl>
                        <p>
                            <Icon name="alert" size={14} />
                            Penalty details: Late return assessed. Physical receipt / inspection is required for official assessment.
                        </p>
                    </div>
                </div>

                <section className="penalty-evidence-section">
                    <div className="penalty-section-heading">
                        <h3>Return evidence</h3>
                        <span>Empty evidence state</span>
                    </div>
                    <div className="penalty-evidence-empty">
                        <div><Icon name="camera" size={26} /></div>
                        <strong>No return photo uploaded</strong>
                        <p>Extension cord has not been received. Once the item is returned and inspected, evidence can be attached here.</p>
                    </div>
                    <div className="penalty-section-note">
                        <Icon name="alert" size={14} />
                        <div><strong>Notes</strong><span>Physical return is expected, but the item has not been received. Inspection cannot start until the equipment is returned.</span></div>
                    </div>
                </section>

                <section className="penalty-policy-section">
                    <div className="penalty-section-heading">
                        <h3>Policy &amp; calculation</h3>
                        <span>Transparent specimen</span>
                    </div>
                    <dl>
                        <div><dt>Policy</dt><dd>Not selected</dd></div>
                        <div><dt>Official rate</dt><dd>No rate selected</dd></div>
                        <div><dt>Calculation</dt><dd>Not available</dd></div>
                    </dl>
                    <div className="penalty-section-note">
                        <Icon name="alert" size={14} />
                        <div><strong>Assessment note</strong><span>Late return is intentional? Transparent because the recorded is still pending assessment. Once a policy is selected and the amount is calculated, this area will show the basis for the charge.</span></div>
                    </div>
                </section>

                <section className="penalty-resolution-section">
                    <div className="penalty-section-heading">
                        <h3>Resolution control</h3>
                        <span className="is-disabled">Disabled</span>
                    </div>
                    <dl>
                        <div><dt>Eligibility</dt><dd>Not assessed</dd></div>
                        <div><dt>Reason</dt><dd>Amount is not calculated and policy is not selected.</dd></div>
                        <div><dt>Next step</dt><dd>Review assessment actions</dd></div>
                    </dl>
                    <div className="penalty-resolution-actions">
                        <button className="penalty-mark-paid" disabled type="button">Mark as Paid</button>
                        <button className="request-cancel-button" onClick={onBack} type="button">Cancel</button>
                    </div>
                    <div className="penalty-section-note">
                        <Icon name="clock" size={14} />
                        <span>Payment can be recorded only after an authorized assessment. Return completion remains separate.</span>
                    </div>
                </section>

                <section className="penalty-specimen-section">
                    <div className="penalty-section-heading">
                        <h3>Future assessed record specimen</h3>
                        <span>Static audit sample</span>
                    </div>
                    <dl>
                        <div><dt>Amount</dt><dd>Enter approved assessed amount</dd></div>
                        <div><dt>Reference</dt><dd>Select assessed penalty</dd></div>
                        <div><dt>Date</dt><dd>Select resolution date</dd></div>
                        <div><dt>Authorized admin</dt><dd>Admin</dd></div>
                    </dl>
                    <div className="penalty-section-note">
                        <Icon name="alert" size={14} />
                        <div><strong>Note</strong><span>Penalty amount is confirmed after inspection. Payment was recorded manually and the record was marked as resolved.</span></div>
                    </div>
                    {isPaid && (
                        <div className="penalty-history">
                            <strong><Icon name="check" size={14} /> Paid / Resolved</strong>
                            <p>18 Sep 2026 · 08:15 AM - Admin recorded payment and marked the penalty as resolved.</p>
                        </div>
                    )}
                </section>
            </section>

            <footer className="penalty-details-footer">
                <div>
                    <strong>Back to Penalty Management</strong>
                    <span>Review assessment actions, cancellation, and feedback.</span>
                </div>
                <div>
                    <button className="request-cancel-button" onClick={onBack} type="button">Back</button>
                    <button className="request-action-button" onClick={onBack} type="button">Review assessment actions</button>
                </div>
            </footer>
        </div>
    );
};

export default PenaltyDetails;
