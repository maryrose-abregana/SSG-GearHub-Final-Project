export default function RequestHistory({ view, viewProps }) {
  const {
     selectedHistoryRequest,
    onNavigate,
    formatHistoryDate,
    submitBorrowingFeedback,
    renderFeedbackStars,
    borrowingRating,
    setBorrowingRating,
    equipmentRating,
    setEquipmentRating,
    feedbackComments,
    setFeedbackComments,
    setShowAfterReturn,
    setShowEquipmentReturned,
    formatApprovedTimestamp,
    formatReturnRecord,
    filteredRequests,
    formatHistoryRequestDate,
    setSelectedHistoryRequestId,
  } = viewProps;

  if (view === 'submitted-feedback') {
    return (
      <section className="submitted-feedback-container" aria-label="Submitted feedback">
                  {/* =========================================================
                      SUBMITTED FEEDBACK SECTION
                  ========================================================= */}
                  <section className="submitted-feedback-hero">
                    <div className="submitted-feedback-smiley-group" aria-hidden="true">
                      <svg className="submitted-feedback-smiley-side" viewBox="0 0 48 54">
                        <circle cx="24" cy="22" r="20" fill="#e11d48" />
                        <polygon points="18,39 28,41 25,49" fill="#e11d48" />
                        <circle cx="17" cy="18" r="2.3" fill="#ffffff" />
                        <circle cx="31" cy="18" r="2.3" fill="#ffffff" />
                        <path d="M15 26 Q24 33 33 26" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
                      </svg>
                      <svg className="submitted-feedback-smiley-center" viewBox="0 0 64 72">
                        <circle cx="32" cy="29" r="27" fill="#e11d48" />
                        <polygon points="27,54 37,54 32,64" fill="#e11d48" />
                        <circle cx="23" cy="23" r="3" fill="#ffffff" />
                        <circle cx="41" cy="23" r="3" fill="#ffffff" />
                        <path d="M20 34 Q32 44 44 34" fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
                      </svg>
                      <svg className="submitted-feedback-smiley-side" viewBox="0 0 48 54">
                        <circle cx="24" cy="22" r="20" fill="#e11d48" />
                        <polygon points="20,41 30,39 23,49" fill="#e11d48" />
                        <circle cx="17" cy="18" r="2.3" fill="#ffffff" />
                        <circle cx="31" cy="18" r="2.3" fill="#ffffff" />
                        <path d="M15 26 Q24 33 33 26" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
                      </svg>
                    </div>
                    <h1>Thank You!</h1>
                    <p>Your feedback has been submitted successfully</p>
                  </section>
      
                  <section className="submitted-feedback-card" aria-label="Equipment summary">
                    <div className="submitted-feedback-thumb">
                      {selectedHistoryRequest.equipmentImageUrl ? (
                        <img
                          src={selectedHistoryRequest.equipmentImageUrl}
                          alt={selectedHistoryRequest.equipmentName || selectedHistoryRequest.title || 'Equipment'}
                          loading="lazy"
                        />
                      ) : (
                        <span>Image unavailable</span>
                      )}
                    </div>
                    <div className="submitted-feedback-equipment-info">
                      <h2>{selectedHistoryRequest.equipmentName || selectedHistoryRequest.title || 'Not provided'}</h2>
                      <span>Return confirmed by admin</span>
                    </div>
                  </section>
      
                  <section className="submitted-feedback-actions">
                    <button type="button" onClick={() => onNavigate?.('home')}>
                      Back to My Home
                    </button>
                  </section>
      
                  <footer className="submitted-feedback-footer">
                    <p>
                      Feedback submitted for {selectedHistoryRequest.equipmentName || selectedHistoryRequest.title || 'the equipment'}.
                    </p>
                    <p>
                      Returned: {selectedHistoryRequest.returnCompletedAt
                        ? formatHistoryDate(new Date(selectedHistoryRequest.returnCompletedAt).toISOString().slice(0, 10))
                        : 'September 13, 2026'}.
                    </p>
                    <p>The equipment return was confirmed by the admin.</p>
                  </footer>
                </section>
    );
  }

  if (view === 'after-return') {
    return (
      <section className="after-return-container" aria-label="Give feedback">
                  {/* =========================================================
                      AFTER RETURN SECTION
                  ========================================================= */}
                  <section className="after-return-card after-return-equipment-card" aria-label="Returned equipment summary">
                    <div className="after-return-thumb">
                      {selectedHistoryRequest.equipmentImageUrl ? (
                        <img
                          src={selectedHistoryRequest.equipmentImageUrl}
                          alt={selectedHistoryRequest.equipmentName || selectedHistoryRequest.title || 'Equipment'}
                          loading="lazy"
                        />
                      ) : (
                        <span>Image unavailable</span>
                      )}
                    </div>
                    <div className="after-return-equipment-info">
                      <h2>{selectedHistoryRequest.equipmentName || selectedHistoryRequest.title || 'Not provided'}</h2>
                      <p>
                        Returned: {selectedHistoryRequest.returnCompletedAt
                          ? formatHistoryDate(new Date(selectedHistoryRequest.returnCompletedAt).toISOString().slice(0, 10))
                          : 'September 13, 2026'}
                      </p>
                      <div className="after-return-badge-row">
                        <span>Admin confirmed</span>
                      </div>
                    </div>
                  </section>
      
                  <form className="after-return-form" onSubmit={submitBorrowingFeedback}>
                    <section className="after-return-card after-return-ratings-card">
                      <div className="after-return-rating-group">
                        <label className="after-return-rating-label">Borrowing experience (optional)</label>
                        {renderFeedbackStars(borrowingRating, setBorrowingRating, 'Borrowing experience rating')}
                      </div>
                      <div className="after-return-rating-group">
                        <label className="after-return-rating-label">Equipment rating (optional)</label>
                        {renderFeedbackStars(equipmentRating, setEquipmentRating, 'Equipment rating')}
                      </div>
                    </section>
      
                    <section className="after-return-comments-section">
                      <label htmlFor="after-return-comments" className="after-return-comments-label">
                        Additional Comments (optional)
                      </label>
                      <textarea
                        id="after-return-comments"
                        className="after-return-comments-textarea"
                        placeholder="Share your thoughts..."
                        rows={3}
                        value={feedbackComments}
                        onChange={(event) => setFeedbackComments(event.target.value)}
                      />
                    </section>
      
                    <section className="after-return-actions">
                      <button type="submit" className="after-return-primary-button">
                        Submit Feedback
                      </button>
                      <button
                        type="button"
                        className="after-return-cancel-button"
                        onClick={() => setShowAfterReturn(false)}
                      >
                        Cancel
                      </button>
                    </section>
                  </form>
      
                  <p className="after-return-helper">
                    Available only after the admin confirms the equipment return. Ratings and comments are optional.
                  </p>
                </section>
    );
  }

  if (view === 'equipment-returned') {
    return (
      <section className="equipment-returned-container" aria-label="Equipment returned">
                  {/* =========================================================
                      EQUIPMENT RETURNED SECTION
                  ========================================================= */}
                  <section className="equipment-returned-success-hero">
                    <div className="equipment-returned-success-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <h2 className="equipment-returned-heading">Return confirmed by admin</h2>
                    <p className="equipment-returned-subtitle">
                      Illustrative completion after admin receipt, inspection and confirmation. No actual return is recorded in the current snapshot.
                    </p>
                  </section>
      
                  <section className="equipment-returned-card" aria-label="Equipment summary">
                    <div className="equipment-returned-thumb">
                      {selectedHistoryRequest.equipmentImageUrl ? (
                        <img
                          src={selectedHistoryRequest.equipmentImageUrl}
                          alt={selectedHistoryRequest.equipmentName || selectedHistoryRequest.title || 'Equipment'}
                          loading="lazy"
                        />
                      ) : (
                        <span>Image unavailable</span>
                      )}
                    </div>
                    <div className="equipment-returned-info">
                      <h3>
                        {selectedHistoryRequest.equipmentName || selectedHistoryRequest.title || 'Not provided'}
                        {' · '}Qty {selectedHistoryRequest.quantity ?? 'Not provided'}
                      </h3>
                      <p>{selectedHistoryRequest.id || 'Not provided'}</p>
                      <p>
                        Intended: {formatHistoryDate(selectedHistoryRequest.borrowingDate)} – {formatHistoryDate(selectedHistoryRequest.expectedReturnDate)}
                      </p>
                      <p>{selectedHistoryRequest.purpose || 'Not provided'}</p>
                    </div>
                  </section>
      
                  <section className="equipment-returned-status" role="status">
                    <h3>Completed · Admin-confirmed</h3>
                    <div className="equipment-returned-status-row">
                      <span aria-hidden="true" />
                      <p>Illustrative state only</p>
                    </div>
                  </section>
      
                  <section className="equipment-returned-actions">
                    <button
                      type="button"
                      className="equipment-returned-primary-button"
                      onClick={() => setShowEquipmentReturned(false)}
                    >
                      View My Request
                    </button>
                    <button
                      type="button"
                      className="equipment-returned-home-button"
                      onClick={() => onNavigate?.('home')}
                    >
                      Back to Home
                    </button>
                  </section>
      
                  <footer className="equipment-returned-footer">
                    <p>Actual return date / condition: Not yet recorded.</p>
                    <p>Admin snapshot, 15 Sep 2026: Pending review.</p>
                  </footer>
                </section>
    );
  }

  if (view === 'history-details') {
    return (
      <section className="history-details-container" aria-label="History details">
                  {/* =========================================================
                      HISTORY DETAILS SECTION
                  ========================================================= */}
                  <section className="history-details-card history-details-equipment-card" aria-label="Equipment summary">
                    <div className="history-details-thumb">
                      {selectedHistoryRequest.equipmentImageUrl ? (
                        <img
                          src={selectedHistoryRequest.equipmentImageUrl}
                          alt={selectedHistoryRequest.equipmentName || selectedHistoryRequest.title || 'Equipment'}
                          loading="lazy"
                        />
                      ) : (
                        <span>Image unavailable</span>
                      )}
                    </div>
                    <div className="history-details-equipment-info">
                      <h3>
                        {selectedHistoryRequest.equipmentName || selectedHistoryRequest.title || 'Not provided'}
                      </h3>
                      <p>{selectedHistoryRequest.id || 'Not provided'} · Qty {selectedHistoryRequest.quantity ?? 'Not provided'}</p>
                      <div className="history-details-badge-row">
                        <span>{selectedHistoryRequest.status || 'Completed'}</span>
                      </div>
                    </div>
                  </section>
      
                  <section className="history-details-card history-details-record-card">
                    <h3 className="history-details-card-title">Illustrative Return Record</h3>
                    <div className="history-details-info-list">
                      <div className="history-details-info-row">
                        <span className="history-details-info-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="9" />
                            <circle cx="12" cy="12" r="5" />
                            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                          </svg>
                        </span>
                        <p>Intended: {formatHistoryDate(selectedHistoryRequest.borrowingDate)} – {formatHistoryDate(selectedHistoryRequest.expectedReturnDate)}</p>
                      </div>
                      <div className="history-details-info-row">
                        <span className="history-details-info-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="16" rx="2" />
                            <line x1="8" y1="9" x2="16" y2="9" />
                            <line x1="8" y1="13" x2="14" y2="13" />
                          </svg>
                        </span>
                        <p>Purpose: {selectedHistoryRequest.purpose || 'Not provided'}</p>
                      </div>
                      <div className="history-details-info-row">
                        <span className="history-details-info-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                            <rect x="9" y="3" width="6" height="4" rx="1" />
                            <path d="M9 14l2 2 4-4" />
                          </svg>
                        </span>
                        <p>Owner: {selectedHistoryRequest.owner || 'SSG'}</p>
                      </div>
                      <div className="history-details-info-row">
                        <span className="history-details-info-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="16" rx="2" />
                            <circle cx="15" cy="15" r="3" />
                            <path d="M14 15l1 1 2-2" />
                          </svg>
                        </span>
                        <p>Submitted: {formatApprovedTimestamp(selectedHistoryRequest.submittedAt) || 'Not yet recorded'}</p>
                      </div>
                      <div className="history-details-info-row">
                        <span className="history-details-info-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2v12" />
                            <path d="M8 18h8l-1-4H9l-1 4z" />
                            <line x1="6" y1="21" x2="18" y2="21" />
                          </svg>
                        </span>
                        <p>Actual return: {formatReturnRecord(selectedHistoryRequest.actualReturn, selectedHistoryRequest.returnCompletedAt)}</p>
                      </div>
                      <div className="history-details-info-row">
                        <span className="history-details-info-icon history-details-info-spacer" aria-hidden="true" />
                        <p>Condition: {selectedHistoryRequest.condition || 'Not yet recorded'}</p>
                      </div>
                      <div className="history-details-info-row">
                        <span className="history-details-info-icon history-details-info-spacer" aria-hidden="true" />
                        <p>Confirmed by: {selectedHistoryRequest.confirmedBy || 'Not yet recorded'}</p>
                      </div>
                      <div className="history-details-info-row">
                        <span className="history-details-info-icon history-details-info-spacer" aria-hidden="true" />
                        <p>Completion: {selectedHistoryRequest.status === 'Returned' ? 'Admin confirmed' : 'Admin confirmation required'}</p>
                      </div>
                    </div>
                  </section>
      
                  <p className="history-details-disclaimer">
                    Completion shown assumes admin receipt, inspection and confirmation. It is not a live completed record.
                  </p>
      
                  <button
                    type="button"
                    className="history-details-card history-details-feedback-card"
                    onClick={() => setShowAfterReturn(true)}
                  >
                    <span className="history-details-feedback-star" aria-hidden="true">⭐</span>
                    <span className="history-details-feedback-text">
                      <span className="history-details-feedback-title">Borrowing Feedback</span>
                      <span className="history-details-feedback-subtitle">How was your experience?</span>
                    </span>
                    <svg className="history-details-feedback-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
      
                  <footer className="history-details-footer">
                    <p>Admin snapshot, 15 Sep 2026: Pending review.</p>
                    <p>Demo only; no actual return timestamp is recorded.</p>
                  </footer>
                </section>
    );
  }

  if (view === 'history-list') {
    return (
      <>
                      {/* =========================================================
                          HISTORY SECTION
                      ========================================================= */}
                      <section className="history-list" aria-label="Request history">
                        {filteredRequests.length > 0 ? filteredRequests.map((request) => (
                          <article key={request.id} className="history-card">
                            <div className="history-thumb-wrapper">
                              {request.equipmentImageUrl ? (
                                <img
                                  src={request.equipmentImageUrl}
                                  alt={request.equipmentName || request.title || 'Equipment'}
                                  className="history-thumbnail"
                                  loading="lazy"
                                />
                              ) : (
                                <span className="history-image-unavailable">Image unavailable</span>
                              )}
                            </div>
                            <div className="history-details">
                              <h2 className="history-item-name">
                                {request.equipmentName || request.title || 'Equipment not provided'}
                              </h2>
                              <div className="history-meta-group">
                                <p className="history-meta-line">
                                  Request date: {formatHistoryRequestDate(request.submittedAt)}
                                </p>
                                <p className="history-meta-line">
                                  Borrowing {formatHistoryDate(request.borrowingDate)} – {formatHistoryDate(request.expectedReturnDate)}
                                  {' · '}Due {formatHistoryDate(request.expectedReturnDate)}
                                </p>
                                {request.id && (
                                  <p className="history-meta-line">Request ID: {request.id}</p>
                                )}
                              </div>
                              {(request.quantity !== undefined || request.purpose) && (
                                <p className="history-note-line">
                                  {request.quantity !== undefined && `Quantity ${request.quantity}`}
                                  {request.quantity !== undefined && request.purpose && ' · '}
                                  {request.purpose}
                                </p>
                              )}
                              <div className="history-card-footer">
                                <span className="history-status-text">{request.status || 'Status not provided'}</span>
                                <span className="history-dot" aria-hidden="true">·</span>
                                <button
                                  type="button"
                                  className="view-details-link"
                                  onClick={() => {
                                    setSelectedHistoryRequestId(request.id);
                                    setShowEquipmentReturned(true);
                                  }}
                                >
                                  View Details
                                </button>
                              </div>
                            </div>
                          </article>
                        )) : (
                          <p className="history-empty-state">No completed requests to show.</p>
                        )}
                      </section>
                    </>
    );
  }

  return null;
}
