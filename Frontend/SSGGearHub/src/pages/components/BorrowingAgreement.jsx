const AgreementCheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polyline points="9 12 11.5 14.5 15.5 9.5" />
  </svg>
);

const AgreementWarningIcon = () => (
  <svg viewBox="0 0 24 24" fill="#dc2626" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" stroke="#ffffff" strokeWidth="2" />
    <line x1="12" y1="17" x2="12.01" y2="17" stroke="#ffffff" strokeWidth="2" />
  </svg>
);

const AgreementClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const AgreementWrenchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
);

const AgreementLostItemIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

const AgreementLightbulbIcon = () => (
  <svg viewBox="0 0 24 24" fill="#facc15" stroke="#ca8a04" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18h6" />
    <path d="M10 22h4" />
    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
  </svg>
);

const AgreementQrGraphic = () => (
  <svg viewBox="0 0 100 100" fill="#0f172a" role="img" aria-label="Nonfunctional prototype QR graphic">
    <rect x="8" y="8" width="26" height="26" rx="2" fill="none" stroke="#0f172a" strokeWidth="5" />
    <rect x="16" y="16" width="10" height="10" rx="1" />
    <rect x="66" y="8" width="26" height="26" rx="2" fill="none" stroke="#0f172a" strokeWidth="5" />
    <rect x="74" y="16" width="10" height="10" rx="1" />
    <rect x="8" y="66" width="26" height="26" rx="2" fill="none" stroke="#0f172a" strokeWidth="5" />
    <rect x="16" y="74" width="10" height="10" rx="1" />
    <rect x="42" y="8" width="6" height="6" />
    <rect x="52" y="8" width="6" height="6" />
    <rect x="42" y="18" width="6" height="12" />
    <rect x="52" y="22" width="8" height="6" />
    <rect x="8" y="42" width="10" height="6" />
    <rect x="24" y="42" width="10" height="6" />
    <rect x="42" y="38" width="12" height="6" />
    <rect x="60" y="42" width="8" height="6" />
    <rect x="74" y="42" width="18" height="6" />
    <rect x="14" y="52" width="14" height="6" />
    <rect x="36" y="52" width="8" height="10" />
    <rect x="50" y="50" width="10" height="8" />
    <rect x="68" y="52" width="10" height="6" />
    <rect x="84" y="52" width="8" height="12" />
    <rect x="42" y="68" width="8" height="8" />
    <rect x="56" y="64" width="10" height="6" />
    <rect x="72" y="68" width="8" height="10" />
    <rect x="84" y="72" width="8" height="8" />
    <rect x="42" y="84" width="14" height="8" />
    <rect x="62" y="80" width="8" height="12" />
    <rect x="76" y="84" width="16" height="8" />
  </svg>
);

export default function BorrowingAgreement({ view, viewProps }) {
  const {
     selectedReturnPendingRequest,
    formatApprovedDate,
    formatApprovedTimestamp,
    selectedActiveRequest,
    returnToActiveBorrowings,
    agreementCheckboxChecked,
    setAgreementCheckboxChecked,
    acceptBorrowingAgreement,
  } = viewProps;

  if (view === 'return-agreement') {
    return (
      <section className="borrowing-agreement-container borrowing-agreement-active-container" aria-label="Borrowing Agreement">
                  {/* =========================================================
                      BORROWING AGREEMENT - ACTIVE SECTION
                  ========================================================= */}
                  <section className="borrowing-agreement-active-section" aria-label="Active Borrowing Agreement">
                    <section className="borrowing-agreement-card borrowing-agreement-active-summary">
                      <div className="borrowing-agreement-active-equipment-thumb">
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
                      <div className="borrowing-agreement-active-equipment-info">
                        <h2>{selectedReturnPendingRequest.equipmentName || selectedReturnPendingRequest.title || 'Not provided'}</h2>
                        <p>Intended start: {formatApprovedDate(selectedReturnPendingRequest.borrowingDate) || 'Not provided'}</p>
                        <p>Due date: {formatApprovedDate(selectedReturnPendingRequest.expectedReturnDate) || 'Not provided'}</p>
                        <p>Purpose: {selectedReturnPendingRequest.purpose || 'Not provided'}</p>
                        <p className="borrowing-agreement-active-handover-note">
                          Simulated handover. Actual handover: Not yet recorded.
                        </p>
                        <span className="status-badge available borrowing-agreement-active-status">
                          Active Borrowing
                        </span>
                      </div>
                    </section>
      
                    <section className="borrowing-agreement-card">
                      <h2 className="borrowing-agreement-card-title">Your Responsibilities</h2>
                      <ul className="borrowing-agreement-info-list">
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementCheckIcon /></span>
                          <span className="borrowing-agreement-list-text">Use the equipment properly and for academic purpose only.</span>
                        </li>
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementCheckIcon /></span>
                          <span className="borrowing-agreement-list-text">Return it on or before the scheduled due date.</span>
                        </li>
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementCheckIcon /></span>
                          <span className="borrowing-agreement-list-text">Report any damage, malfunction, or issue immediately.</span>
                        </li>
                      </ul>
                    </section>
      
                    <section className="borrowing-agreement-card">
                      <div className="borrowing-agreement-penalties-header">
                        <AgreementWarningIcon />
                        <h2 className="borrowing-agreement-card-title">Possible Penalties</h2>
                      </div>
                      <ul className="borrowing-agreement-info-list">
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementClockIcon /></span>
                          <span className="borrowing-agreement-list-text">Late Return · Any penalty requires SSG review under the applicable approved policy; no automatic charge.</span>
                        </li>
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementWrenchIcon /></span>
                          <span className="borrowing-agreement-list-text">Damaged Equipment · Damage will be assessed by the SSG before any charge.</span>
                        </li>
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementLostItemIcon /></span>
                          <span className="borrowing-agreement-list-text">Lost Equipment · Replacement or payment may be required based on the item’s assessed value.</span>
                        </li>
                      </ul>
                    </section>
      
                    <section className="borrowing-agreement-card borrowing-agreement-active-acknowledgment">
                      <h2 className="borrowing-agreement-card-title">Accepted Acknowledgment</h2>
                      <p>
                        {selectedReturnPendingRequest.agreementAccepted
                          ? `Read-only accepted agreement for ${selectedReturnPendingRequest.id || 'Not provided'} · ${selectedReturnPendingRequest.requesterName || 'Not provided'} · ${selectedReturnPendingRequest.requesterStudentId || 'Not provided'}.`
                          : `No accepted agreement record is available for ${selectedReturnPendingRequest.id || 'this request'}.`}
                      </p>
                      <p>
                        Current request status: {selectedReturnPendingRequest.status || 'Not provided'}.
                        {selectedReturnPendingRequest.agreementAcceptedAt
                          ? ` Accepted ${formatApprovedTimestamp(selectedReturnPendingRequest.agreementAcceptedAt)}.`
                          : ''}
                      </p>
                      <span className={`status-badge ${selectedReturnPendingRequest.agreementAccepted ? 'available' : 'pending'}`}>
                        {selectedReturnPendingRequest.agreementAccepted ? 'Accepted' : 'Not recorded'}
                      </span>
                    </section>
      
                    <p className="borrowing-agreement-active-qr-note">
                      QR prototype-only · nonfunctional
                    </p>
                  </section>
                </section>
    );
  }

  if (view === 'agreement-confirmed') {
    return (
      <>
                  {/* =========================================================
                      AGREEMENT CONFIRMED SECTION
                  ========================================================= */}
                  <section className="agreement-confirmed-container" aria-label="Agreement Confirmed">
                    <section className="agreement-confirmed-page-header">
                      <p className="agreement-confirmed-status-line">Agreement accepted</p>
                      <p className="agreement-confirmed-status-line">Awaiting collection at SSG Office.</p>
                      <p className="agreement-confirmed-meta-note">
                        Current status: {selectedActiveRequest.status || 'Not provided'}. Actual handover: Not yet recorded.
                      </p>
                    </section>
      
                    <section className="agreement-confirmed-card">
                      <div className="agreement-confirmed-summary-header">
                        <div className="agreement-confirmed-summary-heading">
                          <h2 className="agreement-confirmed-card-title">Request summary</h2>
                          <p className="agreement-confirmed-card-subtitle">Collect at SSG Office</p>
                        </div>
                        <span className="status-badge pending agreement-confirmed-status-badge">
                          {selectedActiveRequest.status || 'Not provided'}
                        </span>
                      </div>
      
                      {selectedActiveRequest.equipmentImageUrl ? (
                        <img
                          className="agreement-confirmed-equipment-image"
                          src={selectedActiveRequest.equipmentImageUrl}
                          alt={selectedActiveRequest.equipmentName || selectedActiveRequest.title || 'Equipment'}
                        />
                      ) : (
                        <div className="agreement-confirmed-equipment-image-fallback">Image not provided</div>
                      )}
      
                      <div className="agreement-confirmed-summary-details">
                        <div className="agreement-confirmed-summary-row">
                          <span className="agreement-confirmed-summary-label">Request ID</span>
                          <span className="agreement-confirmed-summary-value">{selectedActiveRequest.id || 'Not provided'}</span>
                        </div>
                        <div className="agreement-confirmed-summary-row">
                          <span className="agreement-confirmed-summary-label">Student</span>
                          <span className="agreement-confirmed-summary-value">
                            {selectedActiveRequest.requesterName || 'Not provided'} · {selectedActiveRequest.requesterStudentId || 'Not provided'}
                          </span>
                        </div>
                        <div className="agreement-confirmed-summary-row">
                          <span className="agreement-confirmed-summary-label">Equipment</span>
                          <span className="agreement-confirmed-summary-value">
                            {selectedActiveRequest.equipmentName || selectedActiveRequest.title || 'Not provided'} · Qty {selectedActiveRequest.quantity ?? 'Not provided'}
                          </span>
                        </div>
                        <div className="agreement-confirmed-summary-row">
                          <span className="agreement-confirmed-summary-label">Submitted</span>
                          <span className="agreement-confirmed-summary-value">
                            {formatApprovedTimestamp(selectedActiveRequest.submittedAt) || 'Not provided'}
                          </span>
                        </div>
                        <div className="agreement-confirmed-summary-row">
                          <span className="agreement-confirmed-summary-label">Intended dates</span>
                          <span className="agreement-confirmed-summary-value">
                            {formatApprovedDate(selectedActiveRequest.borrowingDate) || 'Not provided'} – {formatApprovedDate(selectedActiveRequest.expectedReturnDate) || 'Not provided'}
                          </span>
                        </div>
                        <div className="agreement-confirmed-summary-row">
                          <span className="agreement-confirmed-summary-label">Purpose</span>
                          <span className="agreement-confirmed-summary-value">{selectedActiveRequest.purpose || 'Not provided'}</span>
                        </div>
                      </div>
                    </section>
      
                    <section className="agreement-confirmed-card">
                      <h2 className="agreement-confirmed-card-title">Collect at SSG Office</h2>
                      <p className="agreement-confirmed-card-description">
                        Agreement acceptance is not physical release. Admin must record handover before Active Borrowing.
                      </p>
                      <div className="agreement-confirmed-checklist">
                        {[
                          'Bring your valid Student ID.',
                          'Check the equipment condition before leaving.',
                          'Report any issue immediately.',
                        ].map((item) => (
                          <div key={item} className="agreement-confirmed-checklist-item">
                            <span className="agreement-confirmed-checklist-icon"><AgreementLightbulbIcon /></span>
                            <span className="agreement-confirmed-checklist-text">{item}</span>
                          </div>
                        ))}
                      </div>
                    </section>
      
                    <section className="agreement-confirmed-card">
                      <h2 className="agreement-confirmed-card-title">QR · Prototype only / Nonfunctional</h2>
                      <p className="agreement-confirmed-card-description">
                        Visual sample only. Do not use for actual collection.
                      </p>
                      <div className="agreement-confirmed-qr-box">
                        <div className="agreement-confirmed-qr-graphic">
                          <AgreementQrGraphic />
                        </div>
                        <p className="agreement-confirmed-qr-caption">
                          Collect in person. Admin records the physical handover before Active Borrowing.
                        </p>
                      </div>
                    </section>
      
                    <button
                      type="button"
                      className="agreement-confirmed-back-button"
                      onClick={returnToActiveBorrowings}
                    >
                      Back to My Requests
                    </button>
                  </section>
                </>
    );
  }

  if (view === 'agreement') {
    return (
      <>
                  {/* =========================================================
                      BORROWING AGREEMENT SECTION
                  ========================================================= */}
                  <section className="borrowing-agreement-container" aria-label="Borrowing Agreement">
                    <section className="borrowing-agreement-card">
                      <div className="borrowing-agreement-snapshot-header">
                        <div className="borrowing-agreement-snapshot-title-group">
                          <h2 className="borrowing-agreement-card-title">Request Summary</h2>
                          <p className="borrowing-agreement-snapshot-subtitle">
                            {selectedActiveRequest.status === 'Approved'
                              ? 'Approved / Pending Release'
                              : selectedActiveRequest.status || 'Not provided'} for {selectedActiveRequest.requesterName || 'Not provided'} · {selectedActiveRequest.id || 'Not provided'}
                          </p>
                        </div>
                          <span className={`status-badge ${selectedActiveRequest.status === 'Awaiting Release' || selectedActiveRequest.status === 'Approved' ? 'pending' : 'available'}`}>
                            {selectedActiveRequest.status === 'Approved' ? 'Approved / Pending Release' : selectedActiveRequest.status || 'Not provided'}
                          </span>
                      </div>
      
                      <div className="borrowing-agreement-snapshot-details">
                        <div className="borrowing-agreement-detail-row">
                          <span className="borrowing-agreement-detail-label">Student</span>
                          <span className="borrowing-agreement-detail-value">{selectedActiveRequest.requesterName || 'Not provided'}</span>
                        </div>
                        <div className="borrowing-agreement-detail-row">
                          <span className="borrowing-agreement-detail-label">Request</span>
                          <span className="borrowing-agreement-detail-value">{selectedActiveRequest.id || 'Not provided'}</span>
                        </div>
                        <div className="borrowing-agreement-detail-row">
                          <span className="borrowing-agreement-detail-label">Submitted</span>
                          <span className="borrowing-agreement-detail-value">{formatApprovedTimestamp(selectedActiveRequest.submittedAt) || 'Not provided'}</span>
                        </div>
                        <div className="borrowing-agreement-detail-row">
                          <span className="borrowing-agreement-detail-label">Intended dates</span>
                          <span className="borrowing-agreement-detail-value">
                            {formatApprovedDate(selectedActiveRequest.borrowingDate) || 'Not provided'} – {formatApprovedDate(selectedActiveRequest.expectedReturnDate) || 'Not provided'}
                          </span>
                        </div>
                        <div className="borrowing-agreement-detail-row">
                          <span className="borrowing-agreement-detail-label">Purpose</span>
                          <span className="borrowing-agreement-detail-value">{selectedActiveRequest.purpose || 'Not provided'}</span>
                        </div>
                      </div>
                    </section>
      
                    <section className="borrowing-agreement-card borrowing-agreement-equipment-card">
                      <div className="borrowing-agreement-equipment-thumb-wrapper">
                        {selectedActiveRequest.equipmentImageUrl ? (
                          <img
                            src={selectedActiveRequest.equipmentImageUrl}
                            alt={selectedActiveRequest.equipmentName || selectedActiveRequest.title || 'Equipment'}
                            className="borrowing-agreement-equipment-thumb"
                          />
                        ) : (
                          <span className="borrowing-agreement-image-fallback">Image unavailable</span>
                        )}
                      </div>
                      <div className="borrowing-agreement-equipment-info">
                        <h2 className="borrowing-agreement-equipment-name">
                          {selectedActiveRequest.equipmentName || selectedActiveRequest.title || 'Not provided'}
                        </h2>
                        <p className="borrowing-agreement-equipment-meta">
                          Qty {selectedActiveRequest.quantity ?? 'Not provided'} · {selectedActiveRequest.purpose || 'Not provided'} · Submitted {formatApprovedTimestamp(selectedActiveRequest.submittedAt) || 'Not provided'}
                        </p>
                        <span className={`status-badge ${selectedActiveRequest.status === 'Awaiting Release' ? 'pending' : 'available'}`}>
                          {selectedActiveRequest.status || 'Not provided'}
                        </span>
                      </div>
                    </section>
      
                    <section className="borrowing-agreement-card">
                      <h2 className="borrowing-agreement-card-title">Your Responsibilities</h2>
                      <ul className="borrowing-agreement-info-list">
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementCheckIcon /></span>
                          <span className="borrowing-agreement-list-text">Use the equipment properly and for academic purpose only.</span>
                        </li>
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementCheckIcon /></span>
                          <span className="borrowing-agreement-list-text">Return it on or before the scheduled due date.</span>
                        </li>
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementCheckIcon /></span>
                          <span className="borrowing-agreement-list-text">Report any damage, malfunction, or issue immediately.</span>
                        </li>
                      </ul>
                    </section>
      
                    <section className="borrowing-agreement-card">
                      <div className="borrowing-agreement-penalties-header">
                        <AgreementWarningIcon />
                        <h2 className="borrowing-agreement-card-title">Possible Penalties</h2>
                      </div>
                      <ul className="borrowing-agreement-info-list">
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementClockIcon /></span>
                          <span className="borrowing-agreement-list-text">Late Return · Any penalty requires SSG review under the applicable approved policy; no automatic charge.</span>
                        </li>
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementWrenchIcon /></span>
                          <span className="borrowing-agreement-list-text">Damaged Equipment · Damage will be assessed by the SSG before any charge.</span>
                        </li>
                        <li className="borrowing-agreement-info-list-item">
                          <span className="borrowing-agreement-list-icon"><AgreementLostItemIcon /></span>
                          <span className="borrowing-agreement-list-text">Lost Equipment · Replacement or payment may be required based on the item’s assessed value.</span>
                        </li>
                      </ul>
                    </section>
      
                    <section className="borrowing-agreement-card">
                      <h2 className="borrowing-agreement-card-title">Acceptance</h2>
                      <p className="borrowing-agreement-acceptance-note">
                        Acceptance is not physical release. Collect at SSG Office and complete admin records handover before Active Borrowing.
                      </p>
                      <label className="borrowing-agreement-checkbox-row">
                        <input
                          type="checkbox"
                          className="borrowing-agreement-checkbox"
                          checked={agreementCheckboxChecked || Boolean(selectedActiveRequest.agreementAccepted)}
                          onChange={(event) => setAgreementCheckboxChecked(event.target.checked)}
                        />
                        <span className="borrowing-agreement-checkbox-label">
                          I have read and agree to the Borrowing Agreement and accept responsibility for the equipment.
                        </span>
                      </label>
                      <button
                        type="button"
                        className="borrowing-agreement-continue-button"
                        disabled={
                          !agreementCheckboxChecked ||
                          selectedActiveRequest.status !== 'Approved' ||
                          selectedActiveRequest.agreementAccepted
                        }
                        onClick={acceptBorrowingAgreement}
                      >
                        I Agree and Continue
                      </button>
                    </section>
                  </section>
                </>
    );
  }

  return null;
}
