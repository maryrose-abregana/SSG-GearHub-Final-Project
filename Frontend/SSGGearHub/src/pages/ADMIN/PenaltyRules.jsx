import { useState } from 'react';
import Icon from '../../components/Icon';
import { isPreviewMode } from '../../api';

const reasons = [
    { title: 'Late Return', icon: 'clock', color: 'red' },
    { title: 'Minor Damage', icon: 'alert', color: 'gold' },
    { title: 'Major Damage', icon: 'equipment', color: 'red' },
    { title: 'Lost Equipment', icon: 'penalty', color: 'red' },
    { title: 'Missing Accessories', icon: 'equipment', color: 'red' },
];

const formatDate = (value) => {
    if (!value) return 'Not set';
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return 'Not set';
    return new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
};

const PenaltyRules = ({ onBack, onSavePolicy, policy }) => {
    const [draft, setDraft] = useState(policy);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const setField = (field) => (event) => {
        setDraft((current) => ({ ...current, [field]: event.target.value }));
        setError('');
        setNotice('');
    };

    const handleCancel = () => {
        setDraft(policy);
        setError('');
        setNotice('');
    };

    const handleSave = (event) => {
        event.preventDefault();
        setError('');
        setNotice('');

        if (!draft.reference.trim() || !draft.effectiveDate || !draft.approver.trim()) {
            setError('Approved policy reference, effective date, and authorized approver are required.');
            return;
        }
        if (!isPreviewMode) {
            setError('Penalty policy changes are not persisted yet. The backend does not provide a policy configuration endpoint.');
            return;
        }

        onSavePolicy({
            ...draft,
            reference: draft.reference.trim(),
            approver: draft.approver.trim(),
            amountBasis: draft.amountBasis.trim(),
        });
        setNotice('Policy configuration saved for this preview session.');
    };

    const hasConfiguration = Boolean(
        policy.reference && policy.effectiveDate && policy.approver && policy.amountBasis,
    );

    return (
        <div className="penalty-rules-page">
            <form onSubmit={handleSave}>
                <div className="admin-page-heading penalty-rules-heading">
                    <div>
                        <h1>Penalty Rules</h1>
                        <p>Settings / Penalty Rules · Demo configuration</p>
                    </div>
                    <div className="penalty-rules-header-actions">
                        <button className="request-cancel-button" onClick={onBack} type="button">
                            <Icon name="arrowLeft" size={14} /> Back to Settings
                        </button>
                        <button className="request-cancel-button" onClick={handleCancel} type="button">Cancel</button>
                        <button className="request-action-button" type="submit">Save policy</button>
                    </div>
                </div>

                <section className="admin-panel penalty-rule-config-panel">
                    <div className="penalty-rule-panel-heading">
                        <div>
                            <h2>Policy configuration</h2>
                            <p>Configure approved-policy references and authorization details. Amounts and calculations remain blank until school approval is confirmed.</p>
                        </div>
                    </div>
                    <div className="penalty-rule-fields">
                        <label className="penalty-rule-field full">
                            <span>Approved policy reference</span>
                            <div><Icon name="records" size={14} /><input onChange={setField('reference')} placeholder="Enter approved policy reference" value={draft.reference} /></div>
                        </label>
                        <label className="penalty-rule-field">
                            <span>Effective date</span>
                            <div><Icon name="clock" size={14} /><input onChange={setField('effectiveDate')} type="date" value={draft.effectiveDate} /></div>
                        </label>
                        <label className="penalty-rule-field">
                            <span>Authorization</span>
                            <div><Icon name="user" size={14} /><input onChange={setField('approver')} placeholder="Enter authorized approver" value={draft.approver} /></div>
                        </label>
                        <label className="penalty-rule-field full">
                            <span>Amount / calculation basis</span>
                            <div><Icon name="records" size={14} /><input onChange={setField('amountBasis')} placeholder="Leave blank until school approval is confirmed" value={draft.amountBasis} /></div>
                        </label>
                        <div className="penalty-rule-field full">
                            <span>Review requirement</span>
                            <div className="penalty-rule-readonly"><Icon name="check" size={14} /> Manual review required before penalty is recorded</div>
                        </div>
                    </div>
                    <div className="penalty-rule-config-notes">
                        <strong>Configuration notes</strong>
                        <span>• Approved policy reference and authorization are required before any penalty can be recorded.</span>
                        <span>• Amounts and calculations remain blank until school approval is confirmed.</span>
                        <span>• Return completion is independent of penalty resolution. Payment is recorded as an authorized action with an audit trail.</span>
                    </div>
                </section>

                <section className="admin-panel penalty-reasons-panel">
                    <div className="penalty-rule-panel-heading">
                        <div>
                            <h2>Penalty reasons</h2>
                            <p>Existing categories retained for review. Each reason uses the approved policy reference, effective date, and assessment basis.</p>
                        </div>
                    </div>
                    <div className="penalty-reasons-list">
                        {reasons.map((reason) => (
                            <article className="penalty-reason-card" key={reason.title}>
                                <div className="penalty-reason-main">
                                    <span className={`penalty-reason-icon ${reason.color}`}><Icon name={reason.icon} size={15} /></span>
                                    <div><strong>{reason.title}</strong><small>Demo configuration</small></div>
                                    <span className={`penalty-reason-status${hasConfiguration ? ' is-configured' : ''}`}>
                                        {hasConfiguration ? 'Configured' : 'Not configured'}
                                    </span>
                                </div>
                                <dl>
                                    <div><dt>Approved policy reference</dt><dd>{policy.reference ? `${policy.reference} · authorization recorded` : 'Not configured · school approval required'}</dd></div>
                                    <div><dt>Effective date</dt><dd>{formatDate(policy.effectiveDate)}</dd></div>
                                    <div><dt>Assessment basis</dt><dd>{policy.amountBasis || 'Not set'}</dd></div>
                                    <div><dt>Review requirement</dt><dd>Manual review required</dd></div>
                                </dl>
                            </article>
                        ))}
                    </div>
                </section>

                <div className="penalty-rules-policy-note">
                    <Icon name="alert" size={15} />
                    <div>
                        <strong>Policy configuration note</strong>
                        <p>Policy changes do not retroactively change recorded transactions. Return completion remains independent of penalty resolution, and payment is recorded as an authorized action with an audit trail.</p>
                    </div>
                </div>

                {(error || notice) && (
                    <div className={error ? 'request-inline-error' : 'request-inline-success'} role={error ? 'alert' : 'status'}>
                        <Icon name={error ? 'alert' : 'check'} size={16} /> {error || notice}
                    </div>
                )}
            </form>
        </div>
    );
};

export default PenaltyRules;
