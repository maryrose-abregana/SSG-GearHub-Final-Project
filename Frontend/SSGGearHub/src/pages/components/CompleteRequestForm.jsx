export default function CompleteRequestForm({ viewProps }) {
  const {
    closeCompleteRequestForm,
    selectedEquipment,
    submitRequestReview,
    user,
    currentRequestValues,
    updateRequestFormValue,
    quantityError,
    todayDateValue,
    closeEquipmentDetails,
    BackIcon,
  } = viewProps;

  return (
    <>
              {/* COMPLETE REQUEST FORM SECTION */}
              <section className="complete-request-page" aria-labelledby="complete-request-title">
                <header className="complete-request-topbar">
                  <button
                    type="button"
                    aria-label="Back to Request Entry"
                    className="complete-request-back-button"
                    onClick={closeCompleteRequestForm}
                  >
                    <BackIcon />
                  </button>
                </header>
    
                <header className="complete-request-header">
                  <h1 id="complete-request-title">Request equipment</h1>
                  <p>Step 1 of 2 · Enter your request</p>
                </header>
    
                <section className="complete-request-equipment">
                  <div className="complete-request-equipment-image">
                    {selectedEquipment.imageUrl ? (
                      <img
                        src={selectedEquipment.imageUrl}
                        alt={selectedEquipment.name}
                      />
                    ) : (
                      <span>Image unavailable</span>
                    )}
                  </div>
                  <div className="complete-request-equipment-info">
                    <h2>{selectedEquipment.name}</h2>
                    <p>
                      Equipment ID: {selectedEquipment.id} · Owner: SSG
                    </p>
                    <p className="complete-request-availability">
                      Available · {selectedEquipment.quantity} units
                    </p>
                  </div>
                </section>
    
                <form className="complete-request-form" onSubmit={submitRequestReview}>
                  <div className="complete-request-borrower">
                    <span>Borrower</span>
                    {user?.fullName?.trim() && <strong>{user.fullName.trim()}</strong>}
                    {user?.studentId?.trim() && <p>Student ID: {user.studentId.trim()}</p>}
                  </div>
    
                  <p className="complete-request-required">* Required fields</p>
    
                  <label className="complete-request-field">
                    <span>Quantity <b>*</b></span>
                    <input
                      type="number"
                      value={currentRequestValues.quantity}
                      onChange={(event) => updateRequestFormValue('quantity', event.target.value)}
                      aria-describedby="complete-request-quantity-help"
                      aria-invalid={Boolean(quantityError)}
                      required
                    />
                    {quantityError ? (
                      <small id="complete-request-quantity-help" className="complete-request-error" role="alert">
                        {quantityError}
                      </small>
                    ) : (
                      <small id="complete-request-quantity-help">
                        {selectedEquipment.quantity} available · Enter a whole number from 1–{selectedEquipment.quantity}.
                      </small>
                    )}
                  </label>
    
                  <label className="complete-request-field">
                    <span>Intended Borrowing Date <b>*</b></span>
                    <input
                      type="date"
                      min={todayDateValue}
                      value={currentRequestValues.borrowingDate}
                      onChange={(event) => {
                        const borrowingDate = event.target.value;
                        updateRequestFormValue('borrowingDate', borrowingDate);
                        if (
                          currentRequestValues.expectedReturnDate &&
                          currentRequestValues.expectedReturnDate < borrowingDate
                        ) {
                          updateRequestFormValue('expectedReturnDate', borrowingDate);
                        }
                      }}
                      required
                    />
                  </label>
    
                  <label className="complete-request-field">
                    <span>Expected Return Date <b>*</b></span>
                    <input
                      type="date"
                      min={currentRequestValues.borrowingDate || todayDateValue}
                      value={currentRequestValues.expectedReturnDate}
                      onChange={(event) =>
                        updateRequestFormValue('expectedReturnDate', event.target.value)
                      }
                      required
                    />
                    <small>Return date must be on or after borrowing date.</small>
                  </label>
    
                  <label className="complete-request-field">
                    <span>Purpose <b>*</b></span>
                    <input
                      type="text"
                      value={currentRequestValues.purpose}
                      onChange={(event) => updateRequestFormValue('purpose', event.target.value)}
                      required
                    />
                  </label>
    
                  <p className="complete-request-hint">
                    Review your details before submitting. Approval is simulated automatically in this frontend walkthrough.
                  </p>
    
                  <div className="complete-request-actions">
                    <button type="submit" className="complete-request-submit">
                      Review Request
                    </button>
                    <button
                      type="button"
                      className="complete-request-cancel"
                      onClick={closeEquipmentDetails}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </section>
              </>
  );
}
