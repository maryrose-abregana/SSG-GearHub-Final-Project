export default function RequestSubmitted({ viewProps }) {
  const {
    closeRequestSubmitted,
    requestSubmittedId,
    formatSubmittedRelative,
    requestSubmittedAt,
    formatSubmittedExact,
    user,
    selectedEquipment,
    currentRequestValues,
    formatRequestDate,
    submittedStatus,
    viewRequestDetails,
    BackIcon,
  } = viewProps;

  return (
    <>
              {/* REQUEST SUBMITTED SECTION */}
              <section className="request-submitted-page" aria-labelledby="request-submitted-title">
                <header className="request-submitted-topbar">
                  <button
                    type="button"
                    aria-label="Back to Review Request"
                    className="request-submitted-back-button"
                    onClick={closeRequestSubmitted}
                  >
                    <BackIcon />
                  </button>
                </header>
    
                <section className="request-submitted-success">
                  <div className="request-submitted-check" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h1 id="request-submitted-title">Request Submitted!</h1>
                  <p>Your request is now Pending Review.</p>
                </section>
    
                <section className="request-submitted-summary">
                  <div className="request-submitted-card-heading">
                    <h2>Request summary</h2>
                  </div>
                  <dl className="request-submitted-summary-list">
                    <div>
                      <dt>Request ID</dt>
                      <dd>{requestSubmittedId}</dd>
                    </div>
                    <div className="request-submitted-time">
                      <dt>Submitted</dt>
                      <dd>
                        <span>{formatSubmittedRelative(requestSubmittedAt)}</span>
                        <small>{formatSubmittedExact(requestSubmittedAt)}</small>
                      </dd>
                    </div>
                    {user?.fullName?.trim() && (
                      <div>
                        <dt>Requester</dt>
                        <dd>{user.fullName.trim()}</dd>
                      </div>
                    )}
                    <div>
                      <dt>Equipment + Qty</dt>
                      <dd>{selectedEquipment.name} · qty {currentRequestValues.quantity}</dd>
                    </div>
                    <div>
                      <dt>Intended dates</dt>
                      <dd>
                        {formatRequestDate(currentRequestValues.borrowingDate)} – {formatRequestDate(currentRequestValues.expectedReturnDate)}
                      </dd>
                    </div>
                    <div>
                      <dt>Purpose</dt>
                      <dd>{currentRequestValues.purpose}</dd>
                    </div>
                  </dl>
                </section>
    
                <section className="request-submitted-equipment">
                  <div className="request-submitted-equipment-image">
                    {selectedEquipment.imageUrl ? (
                      <img src={selectedEquipment.imageUrl} alt={selectedEquipment.name} />
                    ) : (
                      <span>Image unavailable</span>
                    )}
                  </div>
                  <div className="request-submitted-equipment-info">
                    <h2>{selectedEquipment.name}</h2>
                    <p>qty {currentRequestValues.quantity} requested</p>
                    <div className="request-submitted-stock">
                      <span>Total {selectedEquipment.totalStock}</span>
                      <span>Available {selectedEquipment.quantity}</span>
                      {selectedEquipment.reserved !== undefined && (
                        <span>Reserved {selectedEquipment.reserved}</span>
                      )}
                      {selectedEquipment.borrowed !== undefined && (
                        <span>Borrowed {selectedEquipment.borrowed}</span>
                      )}
                    </div>
                  </div>
                </section>
    
                <section className="request-status-card" aria-label="Request status">
                  <div className="request-status-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="12" y1="18" x2="12" y2="12" />
                      <line x1="9" y1="15" x2="15" y2="15" />
                    </svg>
                  </div>
                  <div>
                    <h2>{submittedStatus}</h2>
                    <p>
                      {submittedStatus === 'Approved'
                        ? 'Automatically approved in this frontend walkthrough'
                        : 'Frontend approval simulation in progress'}
                    </p>
                  </div>
                </section>
    
                <footer className="request-submitted-actions">
                  <button type="button" onClick={viewRequestDetails}>
                    View Request Details
                  </button>
                </footer>
              </section>
              </>
  );
}
