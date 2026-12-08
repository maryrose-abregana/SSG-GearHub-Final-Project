export default function ReturnPending({ view, viewProps }) {
  const {
     selectedReturnPendingRequest,
    formatApprovedDate,
    formatApprovedTimestamp,
    formatReturnRecord,
    startReturnCompletion,
    setShowReturnStatus,
    submitReturnRequest,
    setShowRequestReturn,
    isReturnPendingStatus,
    setShowBorrowingAgreement,
    requestFilterGrid,
    filteredRequests,
    setSelectedReturnPendingRequestId,
    ApprovedDetailIcon,
  } = viewProps;

  if (view === 'return-status') {
    return (
      <section className="return-status-section" aria-label="Return status details">
                  <section className="return-status-equipment-card">
                    <div className="return-status-equipment-thumb">
                      {selectedReturnPendingRequest.equipmentImageUrl ? (
                        <img
                          src={selectedReturnPendingRequest.equipmentImageUrl}
                          alt={selectedReturnPendingRequest.equipmentName || selectedReturnPendingRequest.title || 'Equipment'}
                          loading="lazy"
                        />
                      ) : (
                        <span>Image unavailable</span>
                      )}
                    </div>
                    <div className="return-status-equipment-info">
                      <h2>
                        {selectedReturnPendingRequest.equipmentName || selectedReturnPendingRequest.title || 'Not provided'} · Qty {selectedReturnPendingRequest.quantity ?? 'Not provided'}
                      </h2>
                      <p>{selectedReturnPendingRequest.id || 'Not provided'}</p>
                      <p>
                        {formatApprovedDate(selectedReturnPendingRequest.borrowingDate) || 'Not provided'} – {formatApprovedDate(selectedReturnPendingRequest.expectedReturnDate) || 'Not provided'} (intended)
                      </p>
                      <span className="return-status-equipment-badge">
                        {selectedReturnPendingRequest.status || 'Not provided'}
                      </span>
                    </div>
                  </section>
      
                  <section className="return-status-information-card">
                    <h3 className="return-status-card-title">Borrowing Information</h3>
                    <div className="return-status-info-list">
                      <div className="return-status-info-row">
                        <span className="return-status-info-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="9" />
                            <circle cx="12" cy="12" r="5" />
                            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                          </svg>
                        </span>
                        <p className="return-status-info-line">Purpose: {selectedReturnPendingRequest.purpose || 'Not provided'}</p>
                      </div>
                      <div className="return-status-info-row">
                        <span className="return-status-info-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="16" rx="2" />
                            <line x1="8" y1="9" x2="16" y2="9" />
                            <line x1="8" y1="13" x2="14" y2="13" />
                          </svg>
                        </span>
                        <p className="return-status-info-line">Owner: {selectedReturnPendingRequest.owner || 'Not provided'}</p>
                      </div>
                      <div className="return-status-info-row">
                        <span className="return-status-info-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                        </span>
                        <p className="return-status-info-line">
                          Submitted: {formatApprovedTimestamp(selectedReturnPendingRequest.returnSubmittedAt) || 'Not yet recorded'}
                        </p>
                      </div>
                      <div className="return-status-info-row">
                        <span className="return-status-info-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="16" rx="2" />
                            <circle cx="15" cy="15" r="3" />
                            <path d="m14 15 1 1 2-2" />
                          </svg>
                        </span>
                        <p className="return-status-info-line">
                          Physical return: {formatReturnRecord(selectedReturnPendingRequest.physicalReturn, selectedReturnPendingRequest.physicalReturnAt)}
                        </p>
                      </div>
                      <div className="return-status-info-row">
                        <span className="return-status-info-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2v12" />
                            <path d="M8 18h8l-1-4H9l-1 4z" />
                            <line x1="6" y1="21" x2="18" y2="21" />
                          </svg>
                        </span>
                        <p className="return-status-info-line">
                          Inspection: {formatReturnRecord(selectedReturnPendingRequest.inspection, selectedReturnPendingRequest.inspectionAt)}
                        </p>
                      </div>
                      <div className="return-status-info-row">
                        <span className="return-status-info-icon return-status-info-icon-spacer" aria-hidden="true" />
                        <p className="return-status-info-line">
                          Admin confirmation: {formatReturnRecord(
                            selectedReturnPendingRequest.adminConfirmation,
                            selectedReturnPendingRequest.adminConfirmationAt || selectedReturnPendingRequest.adminConfirmedAt
                          )}
                        </p>
                      </div>
                    </div>
                  </section>
      
                  <section className="return-status-box" role="status">
                    <h3>{selectedReturnPendingRequest.status || 'Not provided'}</h3>
                    <div className="return-status-box-row">
                      <span aria-hidden="true" />
                      <p>
                        {['Completed', 'Returned'].includes(selectedReturnPendingRequest.status)
                          ? 'Return completed'
                          : 'Awaiting physical return'}
                      </p>
                    </div>
                  </section>
      
                  <section className="return-status-next-step" role="note">
                    <span className="return-status-next-step-icon" aria-hidden="true">📒</span>
                    <div>
                      <h3>Next step</h3>
                      <p>
                        Bring all equipment and accessories to SSG Office. Admin receipt, inspection and confirmation are required before Completed.
                      </p>
                    </div>
                  </section>
      
                  <section className="return-status-actions">
                    <button
                      type="button"
                      className="return-status-home-button"
                      onClick={startReturnCompletion}
                    >
                      Back to Home
                    </button>
                  </section>
      
                  <footer className="return-status-footer">
                    <p>Automated return completion is simulated.</p>
                    <p>Physical return, inspection, and admin confirmation: Not yet recorded.</p>
                  </footer>
                </section>
    );
  }

  if (view === 'request-submitted') {
    return (
      <section className="request-submitted-section" aria-label="Return request submitted">
                  {/* =========================================================
                      REQUEST SUBMITTED SECTION
                  ========================================================= */}
                  <section className="request-submitted-hero">
                    <div className="request-submitted-success-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <h2>Return request submitted</h2>
                  </section>
      
                  <section className="request-submitted-equipment-card" aria-label="Equipment summary">
                    <div className="request-submitted-equipment-thumb">
                      {selectedReturnPendingRequest.equipmentImageUrl ? (
                        <img
                          src={selectedReturnPendingRequest.equipmentImageUrl}
                          alt={selectedReturnPendingRequest.equipmentName || selectedReturnPendingRequest.title || 'Equipment'}
                          loading="lazy"
                        />
                      ) : (
                        <span>Image unavailable</span>
                      )}
                    </div>
                    <div className="request-submitted-equipment-info">
                      <h3>
                        {selectedReturnPendingRequest.equipmentName || selectedReturnPendingRequest.title || 'Not provided'} · Qty {selectedReturnPendingRequest.quantity ?? 'Not provided'}
                      </h3>
                      <p>{selectedReturnPendingRequest.id || 'Not provided'}</p>
                      <p>
                        Intended: {formatApprovedDate(selectedReturnPendingRequest.borrowingDate) || 'Not provided'} – {formatApprovedDate(selectedReturnPendingRequest.expectedReturnDate) || 'Not provided'}
                      </p>
                      <p>{selectedReturnPendingRequest.purpose || 'Not provided'}</p>
                    </div>
                  </section>
      
                  <section className="request-submitted-status-box" role="status">
                    <h3>Return Pending</h3>
                    <div className="request-submitted-status-row">
                      <span aria-hidden="true" />
                      <p>Awaiting physical return</p>
                    </div>
                  </section>
      
                  <button
                    type="button"
                    className="request-submitted-view-button"
                    onClick={() => setShowReturnStatus(true)}
                  >
                    View My Request
                  </button>
      
                  <footer className="request-submitted-footer">
                    <p>Simulated future stage; not a live return record.</p>
                    <p>Actual return and inspection: Not yet recorded.</p>
                  </footer>
                </section>
    );
  }

  if (view === 'request-return') {
    return (
      <section className="return-equipment-section" aria-label="Request Return">
                  {/* =========================================================
                      RETURN EQUIPMENT SECTION
                  ========================================================= */}
                  <section className="return-equipment-prompt-header">
                    <div className="return-equipment-prompt-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="5" width="18" height="16" rx="2" />
                        <path d="M16 3v4M8 3v4M3 10h18" />
                        <path d="M8 15l2 2 5-5" />
                      </svg>
                    </div>
                    <h2 className="return-equipment-prompt-title">Request a return?</h2>
                    <p className="return-equipment-prompt-subtitle">
                      Submit a return request for {selectedReturnPendingRequest.equipmentName || selectedReturnPendingRequest.title || 'the equipment'}?
                    </p>
                  </section>
      
                  <section className="return-equipment-card">
                    <div className="return-equipment-thumb">
                      {selectedReturnPendingRequest.equipmentImageUrl ? (
                        <img
                          src={selectedReturnPendingRequest.equipmentImageUrl}
                          alt={selectedReturnPendingRequest.equipmentName || selectedReturnPendingRequest.title || 'Equipment'}
                          loading="lazy"
                        />
                      ) : (
                        <span>Image unavailable</span>
                      )}
                    </div>
                    <div className="return-equipment-info">
                      <h3>
                        {selectedReturnPendingRequest.equipmentName || selectedReturnPendingRequest.title || 'Not provided'} · Qty {selectedReturnPendingRequest.quantity ?? 'Not provided'}
                      </h3>
                      <p>Due {formatApprovedDate(selectedReturnPendingRequest.expectedReturnDate) || 'Not provided'}</p>
                      <p>{selectedReturnPendingRequest.id || 'Not provided'}</p>
                    </div>
                  </section>
      
                  <section className="return-equipment-notice" role="note">
                    <p>
                      Bring all equipment and accessories to SSG Office. Admin receipt, inspection and confirmation are required before Completed.
                    </p>
                  </section>
      
                  <section className="return-equipment-actions" aria-label="Return request actions">
                    <button
                      type="button"
                      className="return-equipment-primary-button"
                      onClick={submitReturnRequest}
                    >
                      Request Return
                    </button>
                    <button
                      type="button"
                      className="return-equipment-cancel-button"
                      onClick={() => setShowRequestReturn(false)}
                    >
                      Cancel
                    </button>
                  </section>
      
                  <footer className="return-equipment-footer">
                    <p>Request status: {selectedReturnPendingRequest.status || 'Not provided'}.</p>
                    <p>Actual return: Not yet recorded.</p>
                  </footer>
                </section>
    );
  }

  if (view === 'request-details') {
    return (
      <>
                  {/* =========================================================
                      REQUEST DETAILS SECTION
                  ========================================================= */}
                  <section className="request-details-section" aria-label="Request Details">
                    <section className="request-details-status-banner" role="status">
                      <span className={`request-details-status-badge${isReturnPendingStatus(selectedReturnPendingRequest.status) ? ' return-pending-status-badge' : ''}`}>
                        {selectedReturnPendingRequest.status || 'Not provided'}
                      </span>
                      <p>Simulated handover. Actual handover: Not yet recorded.</p>
                    </section>
      
                    <section className="request-details-card request-details-equipment-card">
                      <div className="request-details-equipment-thumb">
                        {selectedReturnPendingRequest.equipmentImageUrl ? (
                          <img
                            src={selectedReturnPendingRequest.equipmentImageUrl}
                            alt={selectedReturnPendingRequest.equipmentName || selectedReturnPendingRequest.title || 'Equipment'}
                            loading="lazy"
                          />
                        ) : (
                          <span>Image unavailable</span>
                        )}
                      </div>
                      <div className="request-details-equipment-info">
                        <h2>{selectedReturnPendingRequest.equipmentName || selectedReturnPendingRequest.title || 'Not provided'}</h2>
                        <p>Intended start: {formatApprovedDate(selectedReturnPendingRequest.borrowingDate) || 'Not provided'}</p>
                        <p>Due date: {formatApprovedDate(selectedReturnPendingRequest.expectedReturnDate) || 'Not provided'}</p>
                        <p>Purpose: {selectedReturnPendingRequest.purpose || 'Not provided'}</p>
                      </div>
                    </section>
      
                    <section className="request-details-card request-details-information-card">
                      <h2 className="request-details-card-title">Borrowing Information</h2>
                      <div className="approved-info-list">
                        <div className="approved-info-row">
                          <span className="approved-info-icon"><ApprovedDetailIcon name="calendar" /></span>
                          <div><span className="approved-info-label">Intended start</span><p>{formatApprovedDate(selectedReturnPendingRequest.borrowingDate) || 'Not provided'}</p></div>
                        </div>
                        <div className="approved-info-row">
                          <span className="approved-info-icon"><ApprovedDetailIcon name="calendar" /></span>
                          <div><span className="approved-info-label">Scheduled due date</span><p>{formatApprovedDate(selectedReturnPendingRequest.expectedReturnDate) || 'Not provided'}</p></div>
                        </div>
                        <div className="approved-info-row">
                          <span className="approved-info-icon"><ApprovedDetailIcon name="purpose" /></span>
                          <div><span className="approved-info-label">Purpose</span><p>{selectedReturnPendingRequest.purpose || 'Not provided'}</p></div>
                        </div>
                        <div className="approved-info-row">
                          <span className="approved-info-icon"><ApprovedDetailIcon name="owner" /></span>
                          <div><span className="approved-info-label">Owner</span><p>{selectedReturnPendingRequest.owner || 'Not provided'}</p></div>
                        </div>
                        <div className="approved-info-row">
                          <span className="approved-info-icon"><ApprovedDetailIcon name="time" /></span>
                          <div><span className="approved-info-label">Request Date</span><p>{formatApprovedTimestamp(selectedReturnPendingRequest.submittedAt) || 'Not provided'}</p></div>
                        </div>
                        <div className="approved-info-row">
                          <span className="approved-info-icon"><ApprovedDetailIcon name="purpose" /></span>
                          <div><span className="approved-info-label">Request ID</span><p>{selectedReturnPendingRequest.id || 'Not provided'}</p></div>
                        </div>
                      </div>
                    </section>
      
                    <section className="request-details-card request-details-actions-card">
                      <h2 className="request-details-card-title">Actions</h2>
                      <div className="request-details-actions-stack">
                        <button
                          type="button"
                          className="request-details-button request-details-button-secondary"
                          onClick={() => setShowBorrowingAgreement(true)}
                        >
                          View Borrowing Agreement
                        </button>
                        <button
                          type="button"
                          className="request-details-button request-details-button-primary"
                          onClick={() => setShowRequestReturn(true)}
                        >
                          Request Return
                        </button>
                      </div>
                      <p className="request-details-helper-text">
                        Request Return does not mark equipment returned. Bring all equipment and accessories to the SSG Office for admin receipt, inspection, and confirmation before the record is marked Returned.
                      </p>
                    </section>
      
                    <section className="request-details-note-card" role="note">
                      <h2>Return status</h2>
                      <p>
                        Request {selectedReturnPendingRequest.id || 'Not provided'} is {selectedReturnPendingRequest.status || 'Not provided'}.
                        An administrator must confirm physical receipt and inspection before it is completed.
                      </p>
                    </section>
                  </section>
                </>
    );
  }

  if (view === 'return-pending-list') {
    return (
      <>
                  {/* =========================================================
                      RETURN PENDING SECTION
                  ========================================================= */}
                  {requestFilterGrid}
                  <div className="return-pending-info-banner" role="note">
                    <p>
                      {filteredRequests.length > 0
                        ? 'A return request is pending. An administrator must confirm physical receipt and inspect the equipment before the return is complete.'
                        : 'No requests are currently pending physical return.'}
                    </p>
                  </div>
      
                  <p className="summary-text">
                    {filteredRequests.length} return pending{filteredRequests.length === 1 ? '' : ' requests'}
                  </p>
      
                  <section className="active-borrowings-list" aria-label="Return pending requests">
                    {filteredRequests.length > 0 ? filteredRequests.map((request) => {
                      const equipmentId = request.equipmentId
                        ? String(request.equipmentId).startsWith('EQ-')
                          ? request.equipmentId
                          : `EQ-${String(request.equipmentId).padStart(6, '0')}`
                        : 'Not provided';
                      const equipmentName = request.equipmentName || request.title || 'Not provided';
      
                      return (
                        <article key={request.id} className="active-borrowing-card return-pending-request-card">
                          <header className="active-borrowing-card-header">
                            <span className="request-id">{request.id || 'Not provided'}</span>
                          </header>
      
                          <div className="approved-equipment-status-card">
                            <div className="approved-equipment-thumb">
                              {request.equipmentImageUrl ? (
                                <img
                                  src={request.equipmentImageUrl}
                                  alt={equipmentName}
                                  loading="lazy"
                                />
                              ) : (
                                <span className="return-pending-image-fallback">Image not provided</span>
                              )}
                            </div>
                            <div className="approved-equipment-info">
                              <h2>{equipmentName}</h2>
                              <p className="approved-equipment-meta">Equipment ID: {equipmentId} · Owner: {request.owner || 'Not provided'}</p>
                              <p className="approved-equipment-meta">Quantity {request.quantity ?? 'Not provided'} · {request.category || 'Not provided'}</p>
                            </div>
                          </div>
      
                          <div className="approved-status-badges">
                            <span className="status-badge pending">{request.status || 'Not provided'}</span>
                          </div>
      
                          <div className="approved-info-list">
                            <div className="approved-info-row">
                              <div>
                                <span className="approved-info-label">Borrower</span>
                                <p>{request.requesterName || 'Not provided'} · Student ID: {request.requesterStudentId || 'Not provided'}</p>
                              </div>
                            </div>
                            <div className="approved-info-row">
                              <div>
                                <span className="approved-info-label">Submitted</span>
                                <p>{formatApprovedTimestamp(request.submittedAt) || 'Not provided'}</p>
                              </div>
                            </div>
                            <div className="approved-info-row">
                              <div>
                                <span className="approved-info-label">Intended borrowing → Expected return</span>
                                <p>{formatApprovedDate(request.borrowingDate) || 'Not provided'} → {formatApprovedDate(request.expectedReturnDate) || 'Not provided'}</p>
                              </div>
                            </div>
                            <div className="approved-info-row">
                              <div>
                                <span className="approved-info-label">Purpose</span>
                                <p>{request.purpose || 'Not provided'}</p>
                              </div>
                            </div>
                          </div>
      
                          <button
                            type="button"
                            className="active-borrowing-history-btn return-pending-view-details-button"
                            onClick={() => setSelectedReturnPendingRequestId(request.id)}
                          >
                            View Details
                          </button>
                        </article>
                      );
                    }) : (
                      <p className="empty-state">No requests are currently pending physical return.</p>
                    )}
                  </section>
      
                  <section className="return-pending-instructions-box">
                    <h2>Return to the SSG Office</h2>
                    <p>
                      Bring {filteredRequests[0]?.equipmentName || filteredRequests[0]?.title || 'the equipment'} and all supplied accessories to the SSG Office, CTU Argao Campus. An administrator must confirm physical receipt and inspection before the request is considered returned.
                    </p>
                  </section>
      
                  {filteredRequests.length > 0 && (
                    <p className="info-note">
                      A return is already pending for this request. Do not submit a duplicate return request.
                    </p>
                  )}
                </>
    );
  }

  return null;
}
