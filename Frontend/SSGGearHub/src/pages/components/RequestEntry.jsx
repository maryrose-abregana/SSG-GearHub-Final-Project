export default function RequestEntry({ viewProps }) {
  const {
    closeEquipmentDetails,
    selectedEquipment,
    equipmentOwner,
    openCompleteRequestForm,
    BackIcon,
  } = viewProps;

  return (
    <>
              {/* REQUEST ENTRY SECTION */}
              <section className="request-entry" aria-labelledby="request-entry-title">
                <header className="request-entry-topbar">
                  <button
                    type="button"
                    aria-label="Back to Browse Equipment"
                    className="request-entry-back-button"
                    onClick={closeEquipmentDetails}
                  >
                    <BackIcon />
                  </button>
                </header>
    
                <section className="request-entry-summary">
                  <div className="request-entry-thumb-wrapper">
                    {selectedEquipment.imageUrl ? (
                      <img
                        src={selectedEquipment.imageUrl}
                        alt={selectedEquipment.name}
                        className="request-entry-thumbnail"
                      />
                    ) : (
                      <span className="request-entry-image-unavailable">Image unavailable</span>
                    )}
                  </div>
                  <div className="request-entry-summary-info">
                    <h1 id="request-entry-title" className="request-entry-title">
                      {selectedEquipment.name}
                    </h1>
                    <p className="request-entry-owner">Owner: {equipmentOwner}</p>
                    <div className="request-entry-meta-row">
                      {selectedEquipment.status && (
                        <span className="request-entry-status">{selectedEquipment.status}</span>
                      )}
                      {selectedEquipment.category && (
                        <span className="request-entry-category">
                          Category: {selectedEquipment.category}
                        </span>
                      )}
                    </div>
                  </div>
                </section>
    
                <section className="request-entry-details">
                  <h2 className="request-entry-section-title">Equipment Details</h2>
                  <p className="request-entry-section-subtitle">
                    {selectedEquipment.description}
                  </p>
    
                  <dl className="request-entry-details-grid">
                    {selectedEquipment.category && (
                      <div className="request-entry-grid-item">
                        <dt>Category</dt>
                        <dd>{selectedEquipment.category}</dd>
                      </div>
                    )}
                    <div className="request-entry-grid-item">
                      <dt>Owner</dt>
                      <dd>{equipmentOwner}</dd>
                    </div>
                    {Number.isFinite(selectedEquipment.totalStock) && (
                      <div className="request-entry-grid-item">
                        <dt>Total Stock</dt>
                        <dd>{selectedEquipment.totalStock}</dd>
                      </div>
                    )}
                    {Number.isFinite(selectedEquipment.quantity) && (
                      <div className="request-entry-grid-item">
                        <dt>Available Stock</dt>
                        <dd>{selectedEquipment.quantity}</dd>
                      </div>
                    )}
                  </dl>
                </section>
    
                <p className="request-entry-instruction">
                  {selectedEquipment.name}. Request a quantity up to the currently available stock.
                  Approval is required before collection at the SSG Office.
                </p>
    
                <div className="request-entry-actions">
                  <button
                    type="button"
                    className="request-entry-button request-entry-button-outline"
                    onClick={closeEquipmentDetails}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="request-entry-button request-entry-button-primary"
                    onClick={openCompleteRequestForm}
                  >
                    Request Equipment
                  </button>
                </div>
    
                <p className="request-entry-hint">
                  Next: complete your request form, then review before submitting.
                </p>
              </section>
              </>
  );
}
