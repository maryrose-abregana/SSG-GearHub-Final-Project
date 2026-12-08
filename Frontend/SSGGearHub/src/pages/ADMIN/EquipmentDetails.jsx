import Icon from '../../components/Icon';
import projectorIllustration from '../../assets/projector.svg';

const formatSnapshotDate = (value) => {
    if (!value) return 'Not provided';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not provided';
    return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
};

const EquipmentDetails = ({ equipment, requests, onBack }) => {
    const item = equipment;
    if (!item) {
        return (
            <div className="equipment-details-page">
                <button className="request-back-button" onClick={onBack} type="button">
                    <Icon name="arrowLeft" size={17} /> Equipment Management
                </button>
                <div className="admin-load-error">This equipment record is no longer available.</div>
            </div>
        );
    }

    const related = requests.filter((request) => request.equipmentId === item.equipmentId);
    const reserved = related
        .filter((request) => String(request.status).toLowerCase() === 'approved')
        .reduce((total, request) => total + Number(request.quantity || 0), 0);
    const borrowed = related
        .filter((request) => ['borrowed', 'return requested'].includes(String(request.status).toLowerCase()))
        .reduce((total, request) => total + Number(request.quantity || 0), 0);
    const repair = Number(item.repairStock || 0);
    const pendingRequest = related.find((request) => ['pending', 'approved', 'return requested'].includes(String(request.status).toLowerCase()));

    return (
        <div className="equipment-details-page">
            <div className="admin-page-heading equipment-details-heading">
                <div>
                    <button className="request-back-button" onClick={onBack} type="button">
                        <Icon name="arrowLeft" size={17} /> Equipment Management / Equipment Details
                    </button>
                    <h1>Equipment Details</h1>
                    <p>Sample environment · Snapshot as of {formatSnapshotDate(new Date())}</p>
                </div>
            </div>

            <section className="admin-panel equipment-details-panel">
                <div className="equipment-details-top">
                    <div className="equipment-details-summary">
                        <div className="equipment-details-title">
                            <h2>{item.name}</h2>
                            <span>Equipment ID: {item.equipmentId} · Owner: SSG</span>
                        </div>
                        <div className={`equipment-details-condition ${String(item.condition || '').toLowerCase().replace(/\s+/g, '-')}`}>
                            <span>{item.condition || 'Not tracked'}</span>
                        </div>
                    </div>

                    <div className="equipment-details-content">
                        <div className="equipment-details-image">
                            {item.imageUrl
                                ? <img src={item.imageUrl} alt={item.name} />
                                : /projector/i.test(item.name)
                                    ? <img src={projectorIllustration} alt={item.name} />
                                    : <Icon name="equipment" size={50} />}
                        </div>
                        <div className="equipment-details-facts">
                            <dl>
                                <div><dt>Category</dt><dd>{item.category || 'Not provided'}</dd></div>
                                <div><dt>Owner</dt><dd>SSG</dd></div>
                                <div><dt>Total</dt><dd>{item.totalStock ?? 0}</dd></div>
                                <div><dt>Available</dt><dd>{item.availableStock ?? 0}</dd></div>
                                <div><dt>Reserved</dt><dd>{reserved}</dd></div>
                                <div><dt>Borrowed</dt><dd>{borrowed}</dd></div>
                                <div><dt>Under Repair</dt><dd>{repair}</dd></div>
                            </dl>
                        </div>
                    </div>
                </div>

                <div className="equipment-inventory-rule">
                    <span className="equipment-rule-icon"><Icon name="alert" size={15} /></span>
                    <div>
                        <strong>Inventory rule</strong>
                        <p>Total = Available + Reserved + Borrowed + Under Repair. This equipment&apos;s current stock breakdown is shown above.</p>
                    </div>
                </div>

                <div className="equipment-related-request">
                    <div className="equipment-related-heading">
                        <h3>Related request</h3>
                        {pendingRequest && <span className={`admin-status ${String(pendingRequest.status).toLowerCase().replace(/\s+/g, '-')}`}>{pendingRequest.status}</span>}
                    </div>
                    {pendingRequest ? (
                        <>
                            <article className="equipment-request-card">
                                <span className="equipment-request-icon"><Icon name="records" size={17} /></span>
                                <div>
                                    <strong>{pendingRequest.requestId} · {pendingRequest.status}</strong>
                                    <p>{pendingRequest.borrowerName || 'Student'} · Qty {pendingRequest.quantity || 1} · {pendingRequest.status === 'Pending' ? 'Review requested' : 'Request status updated'}</p>
                                </div>
                                <div className="equipment-request-actions">
                                    <button className="request-mini-action" type="button">View Details</button>
                                    {pendingRequest.status === 'Pending' && <button className="request-action-button" type="button">Edit Equipment</button>}
                                </div>
                            </article>
                            <div className="equipment-request-note">
                                This equipment has active reservation or borrowing records. Archive and destructive actions remain unavailable until related units are returned.
                            </div>
                            <div className="equipment-details-actions">
                                <button className="request-cancel-button" type="button" onClick={onBack}>View Details</button>
                                <button className="request-action-button" type="button" onClick={onBack}>Back to Equipment</button>
                            </div>
                        </>
                    ) : (
                        <div className="request-empty-row">
                            <strong>No related requests</strong>
                            <span>This equipment currently has no active request.</span>
                        </div>
                    )}
                </div>
            </section>

            <section className="admin-panel equipment-description-panel">
                <div className="admin-panel-header"><h2>Description</h2></div>
                <p>{item.description || 'No additional description is available for this equipment.'}</p>
            </section>
        </div>
    );
};

export default EquipmentDetails;
