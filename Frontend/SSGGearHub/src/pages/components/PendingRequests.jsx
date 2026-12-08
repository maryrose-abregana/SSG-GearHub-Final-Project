export default function PendingRequests({ view, viewProps }) {
  const {
     pendingDetailsRequest,
    formatSubmittedExact,
    formatRequestDate,
    setSelectedPendingRequest,
    filteredRequests,
    activeFilter,
    submittedRequest,
    formatSubmittedRelative,
  } = viewProps;

  if (view === 'pending-details') {
    return (
      <>
                  {/* =========================================================
                      PENDING REQUEST DETAILS SECTION
                  ========================================================= */}
                  <section className="pending-details-view" aria-labelledby="pending-details-title">
                    <header className="pending-details-header">
                      <h1 id="pending-details-title">Request details</h1>
                      <span className={`status-badge ${pendingDetailsRequest.status === 'Approved' ? 'available' : 'pending'}`}>
                        {pendingDetailsRequest.status || 'Pending Review'}
                      </span>
                      <p>
                        {pendingDetailsRequest.status === 'Approved'
                          ? `${pendingDetailsRequest.id} is Approved in this frontend walkthrough.`
                          : `${pendingDetailsRequest.id} is Pending Review in this frontend walkthrough.`}
                      </p>
                    </header>
      
                    <section className="pending-details-equipment">
                      {pendingDetailsRequest.equipmentImageUrl && (
                        <div className="pending-details-equipment-image">
                          <img
                            src={pendingDetailsRequest.equipmentImageUrl}
                            alt={pendingDetailsRequest.equipmentName}
                          />
                        </div>
                      )}
                      <div className="pending-details-equipment-info">
                        <h2>{pendingDetailsRequest.equipmentName}</h2>
                        <p>Equipment ID: EQ-{String(pendingDetailsRequest.equipmentId).padStart(6, '0')} · Owner: {pendingDetailsRequest.owner || 'SSG'}</p>
                        <p>Quantity {pendingDetailsRequest.quantity} · {pendingDetailsRequest.category || 'Equipment'}</p>
                      </div>
                    </section>
      
                    <section className="pending-details-summary">
                      <h2>Request summary</h2>
                      <dl>
                        <div>
                          <dt>Request ID</dt>
                          <dd>{pendingDetailsRequest.id}</dd>
                        </div>
                        <div>
                          <dt>Borrower</dt>
                          <dd>{pendingDetailsRequest.requesterName || 'Student'} · Student ID: {pendingDetailsRequest.requesterStudentId || 'Not provided'}</dd>
                        </div>
                        <div>
                          <dt>Submitted</dt>
                          <dd>{formatSubmittedExact(pendingDetailsRequest.submittedAt)}</dd>
                        </div>
                        <div>
                          <dt>Intended Borrowing Date</dt>
                          <dd>{formatRequestDate(pendingDetailsRequest.borrowingDate)}</dd>
                        </div>
                        <div>
                          <dt>Expected Return Date</dt>
                          <dd>{formatRequestDate(pendingDetailsRequest.expectedReturnDate)}</dd>
                        </div>
                        <div>
                          <dt>Purpose</dt>
                          <dd>{pendingDetailsRequest.purpose}</dd>
                        </div>
                      </dl>
                    </section>
      
                    <section className="pending-details-notice">
                      <h2>What happens next?</h2>
                      <p>This frontend walkthrough automatically changes the status to Approved after 20 seconds. Equipment release still requires an admin-recorded handover.</p>
                    </section>
      
                    <button
                      type="button"
                      className="pending-details-back"
                      onClick={() => setSelectedPendingRequest(null)}
                    >
                      Back to My Requests
                    </button>
                  </section>
                </>
    );
  }

  if (view === 'pending-list') {
    return (
      <>
                      <p className="summary-text">
                        {filteredRequests.length}{' '}
                        {activeFilter.toLowerCase()} request
                        {filteredRequests.length === 1 ? '' : 's'}
                      </p>
      
                      {/* =========================================================
                          PENDING REQUEST SECTION
                      ========================================================= */}
                      <section className="request-list" aria-label={`${activeFilter} requests`}>
                        {activeFilter === 'Pending' && submittedRequest?.status === 'Pending Review' && (
                          <article className="request-card submitted-request-card">
                            <header className="card-header">
                              <div className="card-header-left">
                                {submittedRequest.id && <span className="request-id">{submittedRequest.id}</span>}
                                <h2 className="request-title">{submittedRequest.equipmentName}</h2>
                                <span className="status-badge pending">Pending Review</span>
                              </div>
                              {submittedRequest.equipmentImageUrl && (
                                <div className="card-thumb-wrapper">
                                  <img src={submittedRequest.equipmentImageUrl} alt={submittedRequest.equipmentName} className="card-thumb" />
                                </div>
                              )}
                            </header>
                            <div className="card-details">
                              <div className="submitted-time-details">
                                <p className="detail-primary">{formatSubmittedRelative(submittedRequest.submittedAt)}</p>
                                <p className="detail-secondary">{formatSubmittedExact(submittedRequest.submittedAt)}</p>
                              </div>
                              <p className="detail-primary">Quantity {submittedRequest.quantity} · {submittedRequest.purpose}</p>
                              <p className="detail-secondary">
                                Intended {formatRequestDate(submittedRequest.borrowingDate)} – {formatRequestDate(submittedRequest.expectedReturnDate)}
                              </p>
                            </div>
                            <button type="button" className="view-details-btn" onClick={() => setSelectedPendingRequest(submittedRequest)}>
                              View Details
                            </button>
                          </article>
                        )}
                        {filteredRequests.filter((request) => request.id !== submittedRequest?.id).length > 0 ? filteredRequests.filter((request) => request.id !== submittedRequest?.id).map((request) => (
                          <article key={request.id} className="request-card">
                            <header className="card-header">
                              <div className="card-header-left">
                                <span className="request-id">{request.id}</span>
                                <h2 className="request-title">{request.title}</h2>
                                <span className="status-badge pending">{request.status}</span>
                              </div>
                            </header>
                            <button type="button" className="view-details-btn" onClick={() => console.log('Viewing details for:', request.id)}>
                              View Details
                            </button>
                          </article>
                        )                  ) : (!(activeFilter === 'Pending' && submittedRequest?.status === 'Pending Review') && (
                          <p className="empty-state">No {activeFilter.toLowerCase()} requests.</p>
                        ))}
                      </section>
      
                      <p className="info-note">
                        After the frontend approval simulation, the request moves to Active Borrowings while awaiting physical release.
                      </p>
                    </>
    );
  }

  return null;
}
