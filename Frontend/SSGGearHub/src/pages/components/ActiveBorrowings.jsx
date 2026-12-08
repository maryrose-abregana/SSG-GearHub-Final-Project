export default function ActiveBorrowings({ view, viewProps }) {
  const {
     selectedActiveRequest,
    formatApprovedDate,
    formatApprovedTimestamp,
    setShowBorrowingAgreement,
    filteredRequests,
    formatRequestDate,
    setSelectedActiveRequest,
    openHistory,
    setActiveFilter,
    pendingRequestCount,
    activeRequestCount,
    returnPendingRequestCount,
    ApprovedDetailIcon,
  } = viewProps;

  if (view === 'approved-details') {
    return (
      <>
                  {/* =========================================================
                      REQUEST DETAILS - APPROVED SECTION
                  ========================================================= */}
                  <section className="approved-details-view" aria-label="Approved request details">
                    <section className="approved-equipment-status-card">
                      {selectedActiveRequest.equipmentImageUrl && (
                        <div className="approved-equipment-thumb">
                          <img
                            src={selectedActiveRequest.equipmentImageUrl}
                            alt={selectedActiveRequest.equipmentName || selectedActiveRequest.title}
                          />
                        </div>
                      )}
                      <div className="approved-equipment-info">
                        <h2>{selectedActiveRequest.equipmentName || selectedActiveRequest.title}</h2>
                        <p className="approved-equipment-meta">
                          {[selectedActiveRequest.id, selectedActiveRequest.requesterName, `qty ${selectedActiveRequest.quantity}`]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        <div className="approved-status-badges">
                          <span className="approved-details-badge approved-details-badge--approved">Approved</span>
                          <span className="status-badge pending">
                            {selectedActiveRequest.status === 'Awaiting Release' ? 'Awaiting Release' : 'Pending Release'}
                          </span>
                        </div>
                      </div>
                    </section>
      
                    <section className="approved-borrowing-info-card">
                      <h2>Borrowing Information</h2>
                      <div className="approved-info-list">
                        <div className="approved-info-row">
                          <span className="approved-info-icon"><ApprovedDetailIcon name="calendar" /></span>
                          <div><span className="approved-info-label">Intended start</span><p>{formatApprovedDate(selectedActiveRequest.borrowingDate)}</p></div>
                        </div>
                        <div className="approved-info-row">
                          <span className="approved-info-icon"><ApprovedDetailIcon name="calendar" /></span>
                          <div><span className="approved-info-label">Scheduled due date</span><p>{formatApprovedDate(selectedActiveRequest.expectedReturnDate)}</p></div>
                        </div>
                        {selectedActiveRequest.purpose && (
                          <div className="approved-info-row">
                            <span className="approved-info-icon"><ApprovedDetailIcon name="purpose" /></span>
                            <div><span className="approved-info-label">Purpose</span><p>{selectedActiveRequest.purpose}</p></div>
                          </div>
                        )}
                        {selectedActiveRequest.owner && (
                          <div className="approved-info-row">
                            <span className="approved-info-icon"><ApprovedDetailIcon name="owner" /></span>
                            <div><span className="approved-info-label">Owner</span><p>{selectedActiveRequest.owner}</p></div>
                          </div>
                        )}
                        <div className="approved-info-row">
                          <span className="approved-info-icon"><ApprovedDetailIcon name="time" /></span>
                          <div><span className="approved-info-label">Request Date</span><p>{formatApprovedTimestamp(selectedActiveRequest.submittedAt)}</p></div>
                        </div>
                      </div>
                    </section>
      
                    <section className="approved-next-step-box">
                      <div className="approved-next-step-heading">
                        <span aria-hidden="true">📒</span>
                        <h2>Next Step</h2>
                      </div>
                      <p>Please read and agree to the Borrowing Agreement before picking up the equipment at the SSG Office.</p>
                      <p>Agreement acceptance is not release. Active Borrowing starts only after admin-recorded handover.</p>
                    </section>
      
                    <footer className="approved-details-action-footer">
                      <button type="button" onClick={() => setShowBorrowingAgreement(true)}>View Borrowing Agreement</button>
                    </footer>
                  </section>
                </>
    );
  }

  if (view === 'active-list') {
    return (
      <section className="active-borrowings-list" aria-label="Active Borrowings requests">
                      {/* =========================================================
                          ACTIVE BORROWINGS SECTION
                      ========================================================= */}
                      {filteredRequests.length > 0 ? filteredRequests.map((request) => (
                        <article key={request.id} className="active-borrowing-card">
                          <header className="active-borrowing-card-header">
                            <div className="active-borrowing-card-heading">
                              {request.id && <span className="request-id">{request.id}</span>}
                              <h2>{request.equipmentName || request.title}</h2>
                              <span className={`status-badge ${request.status === 'Awaiting Release' ? 'pending' : 'available'}`}>
                                {request.status || 'Approved'}
                              </span>
                            </div>
                            {request.equipmentImageUrl && (
                              <div className="active-borrowing-card-image">
                                <img src={request.equipmentImageUrl} alt={request.equipmentName} />
                              </div>
                            )}
                          </header>
                          <div className="active-borrowing-card-details">
                            {request.requesterName && <p>Borrower {request.requesterName}</p>}
                            {request.quantity !== undefined && <p>Quantity {request.quantity}</p>}
                            {request.borrowingDate && <p>Borrowed {formatRequestDate(request.borrowingDate)}</p>}
                            {request.expectedReturnDate && <p>Return by {formatRequestDate(request.expectedReturnDate)}</p>}
                            {request.purpose && <p>{request.purpose}</p>}
                          </div>
                          <div className="active-borrowing-card-actions">
                            <button
                              type="button"
                              className="view-details-btn"
                              onClick={() => setSelectedActiveRequest(request)}
                            >
                              View Details
                            </button>
                            <button
                              type="button"
                              className="active-borrowing-history-btn"
                              onClick={() => openHistory('Active Borrowings')}
                            >
                              View History
                            </button>
                          </div>
                        </article>
                      )) : (
                        <article className="active-borrowings-empty">
                          <h2>No active borrowings</h2>
                          <p>No equipment has been physically released to you yet.</p>
                          <div className="active-borrowings-actions">
                            <span className="active-borrowings-awaiting">Awaiting release</span>
                            <p>Approved requests remain pending release until admin-recorded handover.</p>
                            <div className="active-borrowings-action-row">
                              <button type="button" onClick={() => setActiveFilter('Pending')}>View Pending</button>
                              <button type="button" onClick={() => openHistory('Active Borrowings')}>View History</button>
                            </div>
                          </div>
                        </article>
                      )}
                      <article className="active-borrowings-summary">
                        <strong>{new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date())} · Your requests</strong>
                        <p>
                          Pending {pendingRequestCount}
                          {' · '}Active {activeRequestCount}
                          {' · '}Return Pending {returnPendingRequestCount}
                        </p>
                      </article>
                    </section>
    );
  }

  return null;
}
