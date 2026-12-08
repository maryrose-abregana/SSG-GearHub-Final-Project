export default function ReviewRequest({ viewProps }) {
  const {
    closeReviewRequest,
    selectedEquipment,
    currentRequestValues,
    user,
    formatRequestDate,
    submitRequest,
    editReviewRequest,
    BackIcon,
  } = viewProps;

  return (
    <>
              {/* REVIEW REQUEST SECTION */}
              <section className="review-request-page" aria-labelledby="review-request-title">
                <header className="review-request-topbar">
                  <button
                    type="button"
                    aria-label="Back to Complete Request Form"
                    className="review-request-back-button"
                    onClick={closeReviewRequest}
                  >
                    <BackIcon />
                  </button>
                </header>
    
                <header className="review-request-header">
                  <h1 id="review-request-title">Review Request</h1>
                  <p>Step 2 of 2 · Check before submitting</p>
                </header>
    
                <section className="review-request-equipment">
                  <div className="review-request-equipment-image">
                    {selectedEquipment.imageUrl ? (
                      <img
                        src={selectedEquipment.imageUrl}
                        alt={selectedEquipment.name}
                      />
                    ) : (
                      <span>Image unavailable</span>
                    )}
                  </div>
                  <div className="review-request-equipment-info">
                    <h2>{selectedEquipment.name}</h2>
                    <p>Equipment ID: {selectedEquipment.id} · Owner: SSG</p>
                    <p>Quantity {currentRequestValues.quantity} · {selectedEquipment.category}</p>
                  </div>
                </section>
    
                <section className="review-request-summary">
                  <h2>Request summary</h2>
                  <dl>
                    <div>
                      <dt>Borrower</dt>
                      <dd>
                        {user?.fullName?.trim() || 'Requester name unavailable'}
                        {user?.studentId?.trim() && ` · Student ID: ${user.studentId.trim()}`}
                      </dd>
                    </div>
                    <div>
                      <dt>Intended Borrowing Date</dt>
                      <dd>{formatRequestDate(currentRequestValues.borrowingDate)}</dd>
                    </div>
                    <div>
                      <dt>Expected Return Date</dt>
                      <dd>{formatRequestDate(currentRequestValues.expectedReturnDate)}</dd>
                    </div>
                    <div>
                      <dt>Purpose</dt>
                      <dd>{currentRequestValues.purpose}</dd>
                    </div>
                  </dl>
                </section>
    
                <section className="review-request-notice">
                  <h2>Pending Review</h2>
                  <p>After submission, this frontend walkthrough automatically changes the status to Approved after 20 seconds.</p>
                </section>
    
                <div className="review-request-actions">
                  <button
                    type="button"
                    className="review-request-submit"
                    onClick={submitRequest}
                  >
                    Submit Request
                  </button>
                  <button
                    type="button"
                    className="review-request-edit"
                    onClick={editReviewRequest}
                  >
                    Edit Request
                  </button>
                </div>
              </section>
              </>
  );
}
