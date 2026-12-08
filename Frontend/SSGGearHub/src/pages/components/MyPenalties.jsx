import ProjectorImage from '../../assets/Projector.svg';
const isResolvedPenalty = record => {
  const status = [record.status, record.paymentStatus, record.resolutionStatus].filter(value => typeof value === 'string').join(' ').toLowerCase();
  return status.includes('resolved') || status.includes('paid') || status.includes('complete');
};
const getPenaltyAmount = record => {
  const amount = record.amount ?? record.assessedAmount;
  if (typeof amount === 'number' && Number.isFinite(amount)) return amount;
  if (typeof amount !== 'string') return null;
  const parsed = Number(amount.replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : null;
};
const formatPenaltyAmount = amount => `₱${amount.toLocaleString('en-PH', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})}`;
export default function MyPenalties({
  BackIcon,
  onBack,
  penaltyRecords
}) {
  const outstandingPenaltyAmount = penaltyRecords.reduce((total, record) => {
    if (isResolvedPenalty(record)) return total;
    return total + (getPenaltyAmount(record) ?? 0);
  }, 0);
  const hasOutstandingPenaltyAmount = penaltyRecords.some(record => !isResolvedPenalty(record) && getPenaltyAmount(record) !== null);
  return <div className="my-penalties-container">
    <header className="my-penalties-header">
      <button type="button" className="my-penalties-back-button" aria-label="Return to profile menu" onClick={onBack}>
        <BackIcon />
      </button>
      <h1 className="my-penalties-title">My Penalties</h1>
    </header>

    {/* =========================================================
    MY PENALTIES SECTION
========================================================= */}
    <section className="my-penalties-content">
      <section className="my-penalties-card">
        <div className="my-penalties-card-header">
          <h2>Outstanding Balance</h2>
          <span className="my-penalties-badge my-penalties-badge-info">
            {penaltyRecords.length === 0 ? 'None assessed' : hasOutstandingPenaltyAmount ? 'Assessed' : 'No outstanding amount'}
          </span>
        </div>
        {penaltyRecords.length === 0 ? <>
            <p className="my-penalties-balance-heading">None assessed</p>
            <p className="my-penalties-card-description">
              No penalty amount has been assessed for this user. This does
              not indicate a paid or resolved penalty.
            </p>
          </> : hasOutstandingPenaltyAmount ? <>
            <p className="my-penalties-balance-heading">
              {formatPenaltyAmount(outstandingPenaltyAmount)}
            </p>
            <p className="my-penalties-card-description">
              Outstanding assessed amount from the available frontend records.
            </p>
          </> : <>
            <p className="my-penalties-balance-heading">None outstanding</p>
            <p className="my-penalties-card-description">
              Available penalty records are resolved or do not include an outstanding amount.
            </p>
          </>}
      </section>

      <section className="my-penalties-card">
        <div className="my-penalties-card-header">
          <h2>
            {penaltyRecords.length === 0 ? 'Illustrative History' : 'Penalty History'}
          </h2>
          {penaltyRecords.length === 0 && <span className="my-penalties-badge my-penalties-badge-warning">
              Illustrative Demo
            </span>}
        </div>

        {penaltyRecords.length === 0 ? <div className="my-penalties-history-inner-card">
            <div className="my-penalties-thumb-wrapper">
              <img src={ProjectorImage} alt="Projector" className="my-penalties-thumbnail" loading="lazy" />
            </div>
            <div className="my-penalties-history-details">
              <h3>Projector #01</h3>
              <p>Illustrative Demo – Not an Actual Assessment</p>
              <p>Reason: Late return</p>
              <p>Assessment date: Not provided</p>
              <p>Amount: ₱50.00 | Status: Unpaid</p>
              <p>Excluded from the actual outstanding balance.</p>
              <div className="my-penalties-badges-row">
                <span className="my-penalties-badge my-penalties-badge-danger">
                  Unpaid
                </span>
                <span className="my-penalties-badge my-penalties-badge-warning">
                  Illustrative
                </span>
              </div>
            </div>
          </div> : penaltyRecords.map((record, index) => {
          const status = record.status || record.paymentStatus || record.resolutionStatus || 'Status not provided';
          const amount = getPenaltyAmount(record);
          return <div key={record.id || `${record.equipmentName || 'penalty'}-${index}`} className="my-penalties-history-inner-card">
                <div className="my-penalties-history-details">
                  {record.equipmentName && <h3>{record.equipmentName}</h3>}
                  {record.reason && <p>Reason: {record.reason}</p>}
                  {(record.assessmentDate || record.recordedDate || record.date) && <p>
                      Assessment date:{' '}
                      {record.assessmentDate || record.recordedDate || record.date}
                    </p>}
                  {amount !== null && <p>Amount: {formatPenaltyAmount(amount)}</p>}
                  <p>Status: {status}</p>
                  <div className="my-penalties-badges-row">
                    <span className={`my-penalties-badge ${isResolvedPenalty(record) ? 'my-penalties-badge-info' : 'my-penalties-badge-danger'}`}>
                      {status}
                    </span>
                  </div>
                </div>
              </div>;
        })}
      </section>

      <section className="my-penalties-card">
        <h2>Office Contact</h2>
        <p className="my-penalties-card-description">
          For an assessment or clarification, visit the SSG Office, CTU Argao Campus.
        </p>
      </section>

      <p className="my-penalties-footer-note">
        Unassessed: no amount assessed. Assessed: amount recorded by the office.
        Resolved: resolution recorded by the office.
      </p>
    </section>
  </div>;
}
