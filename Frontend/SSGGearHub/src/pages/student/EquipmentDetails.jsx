import { useRef, useState } from 'react';
import { apiRequest, getApiErrorMessage } from '../../api';
import ProjectorImage from '../../assets/projector.svg';
import LaptopImage from '../../assets/Laptop.svg';
import CameraImage from '../../assets/Camera.svg';
import ExtensionCordImage from '../../assets/Extension Cord.svg';

const LOCAL_IMAGE_KEYWORDS = [
  { keyword: 'extension cord', image: ExtensionCordImage },
  { keyword: 'projector', image: ProjectorImage },
  { keyword: 'laptop', image: LaptopImage },
  { keyword: 'camera', image: CameraImage },
];

function getLocalImage(name) {
  const normalized = (name || '').toLowerCase();
  return LOCAL_IMAGE_KEYWORDS.find(({ keyword }) => normalized.includes(keyword))?.image || null;
}

const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const BrowseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const RequestsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const NotificationsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const ProfileIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const DeviceStatusIcons = () => (
  <span className="status-icons" aria-hidden="true">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M4 17h2v3H4v-3Zm5-4h2v7H9v-7Zm5-4h2v11h-2V9Zm5-4h2v15h-2V5Z" fill="currentColor" />
    </svg>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M5 10.5a10 10 0 0 1 14 0" />
      <path d="M8.5 14a5 5 0 0 1 7 0" />
      <circle cx="12" cy="17.5" r="1" fill="currentColor" stroke="none" />
    </svg>
    <svg width="20" height="16" viewBox="0 0 24 16" fill="none">
      <rect x="1" y="3" width="18" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3.5" y="5.5" width="13" height="5" rx="1" fill="currentColor" />
      <path d="M21 6v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  </span>
);

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

export default function EquipmentDetails({ equipment, onNavigate, token }) {
  const [step, setStep] = useState(1);
  const [requestForm, setRequestForm] = useState({
    quantity: '1',
    intendedBorrowingDate: '',
    expectedReturnDate: '',
    purpose: '',
    agreementAccepted: false,
  });
  const [requestError, setRequestError] = useState('');
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const requestSubmitLock = useRef(false);

  const localToday = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  })();

  const validateRequest = ({ checkSelectedStock = true } = {}) => {
    if (!equipment?.equipmentId) {
      setRequestError('Equipment details are unavailable. Return to Browse and select equipment.');
      return false;
    }
    const quantity = Number(requestForm.quantity);
    const availableStock = Number(equipment.availableStock);
    if (!Number.isInteger(quantity) || quantity < 1) {
      setRequestError('Enter a whole quantity of at least 1.');
      return false;
    }
    if (checkSelectedStock && (!Number.isFinite(availableStock) || quantity > availableStock)) {
      setRequestError(`Requested quantity exceeds available stock (${Number.isFinite(availableStock) ? availableStock : 0}).`);
      return false;
    }
    if (!requestForm.intendedBorrowingDate || !requestForm.expectedReturnDate) {
      setRequestError('Choose both the intended borrowing date and expected return date.');
      return false;
    }
    if (requestForm.intendedBorrowingDate < localToday) {
      setRequestError('Intended borrowing date cannot be in the past.');
      return false;
    }
    if (requestForm.expectedReturnDate <= requestForm.intendedBorrowingDate) {
      setRequestError('Expected return date must be after the intended borrowing date.');
      return false;
    }
    if (!requestForm.purpose.trim()) {
      setRequestError('Enter the purpose of this borrowing request.');
      return false;
    }
    if (!requestForm.agreementAccepted) {
      setRequestError('Accept the borrowing agreement before submitting.');
      return false;
    }

    setRequestError('');
    return true;
  };

  const continueToReview = (event) => {
    event.preventDefault();
    if (validateRequest()) setStep(3);
  };

  const submitBorrowingRequest = async () => {
    if (!equipment || requestSubmitting || requestSubmitLock.current || !validateRequest({ checkSelectedStock: false })) return;

    const quantity = Number(requestForm.quantity);
    setRequestSubmitting(true);
    requestSubmitLock.current = true;
    setRequestError('');
    try {
      const currentEquipment = await apiRequest(
        `/equipment/${encodeURIComponent(equipment.equipmentId)}`,
        { token },
      );
      const currentAvailableStock = Number(currentEquipment?.availableStock);
      if (!Number.isFinite(currentAvailableStock) || quantity > currentAvailableStock) {
        setRequestError(`Requested quantity exceeds current available stock (${Number.isFinite(currentAvailableStock) ? currentAvailableStock : 0}).`);
        return;
      }

      const createdRequest = await apiRequest('/borrowing-requests', {
        method: 'POST',
        token,
        body: {
          equipmentId: equipment.equipmentId,
          quantity,
          intendedBorrowingDate: requestForm.intendedBorrowingDate,
          expectedReturnDate: requestForm.expectedReturnDate,
          purpose: requestForm.purpose.trim(),
          agreementAccepted: requestForm.agreementAccepted,
        },
      });

      const confirmation = createdRequest?.requestId
        ? `Request ${createdRequest.requestId} submitted successfully.`
        : 'Borrowing request submitted successfully.';
      onNavigate?.('requests', confirmation);
    } catch (error) {
      setRequestError(getApiErrorMessage(error));
    } finally {
      requestSubmitLock.current = false;
      setRequestSubmitting(false);
    }
  };

  if (!equipment?.equipmentId) {
    return (
      <div className="mobile-container browse-page equipment-details-page">
        <main className="content-area">
          <section className="equipment-details-card" role="status">
            <header className="equipment-details-header">
              <button
                type="button"
                className="student-page-back-button equipment-details-back"
                aria-label="Back to Browse Equipment"
                onClick={() => onNavigate?.('browse')}
              >
                <BackIcon />
              </button>
              <h1 className="page-title">Equipment details unavailable</h1>
            </header>
            <p>Please return to Browse Equipment and select an item.</p>
          </section>
        </main>
      </div>
    );
  }

  const image = equipment.imageUrl || getLocalImage(equipment.name);

  return (
    <div className="mobile-container browse-page equipment-details-page">
      <header className="status-bar">
        <span className="status-time">8:00</span>
        <DeviceStatusIcons />
      </header>

      <main className="content-area">
        <header className="header-section equipment-details-header">
          <button
            type="button"
            className="student-page-back-button equipment-details-back"
            aria-label="Back to Browse Equipment"
            onClick={() => onNavigate?.('back')}
          >
            <BackIcon />
          </button>
          <h1 className="page-title">Equipment Details &amp; Borrowing</h1>
        </header>

        <section className="equipment-details-card" aria-labelledby="selected-equipment-title">
          <ol className="borrowing-stepper" aria-label="Borrowing request steps">
            {[1, 2, 3].map((stepNumber) => (
              <li key={stepNumber} className={stepNumber === step ? 'is-current' : stepNumber < step ? 'is-complete' : ''}>
                <span>{stepNumber}</span>
                <span>{['Equipment', 'Request Form', 'Review'][stepNumber - 1]}</span>
              </li>
            ))}
          </ol>

          {step === 1 && <>
          {image ? (
            <img className="equipment-details-image" src={image} alt={equipment.name} />
          ) : (
            <div className="equipment-details-image equipment-details-image-fallback" role="img" aria-label={`No image available for ${equipment.name}`}>
              Image unavailable
            </div>
          )}
          <div className="equipment-details-copy">
            <h2 className="item-name" id="selected-equipment-title">{equipment.name}</h2>
            <span className="item-category">{equipment.category || 'Category unavailable'}</span>
            <p>{equipment.description || 'No description available.'}</p>
            <p><strong>Equipment ID:</strong> {equipment.equipmentId}</p>
            <p><strong>Owner:</strong> {equipment.owner || 'Owner unavailable'}</p>
            <p><strong>Total stock:</strong> {equipment.totalStock ?? 'Unavailable'}</p>
            <p><strong>Available stock:</strong> {equipment.availableStock ?? 'Unavailable'}</p>
          </div>
          {Number(equipment.availableStock) > 0 ? (
            <div className="borrowing-actions">
              <button type="button" className="secondary-button" onClick={() => onNavigate?.('browse')}>Cancel</button>
              <button type="button" className="primary-button" onClick={() => { setRequestError(''); setStep(2); }}>Request Equipment</button>
            </div>
          ) : (
            <div className="borrowing-actions">
              <p role="status">This equipment is currently unavailable to borrow.</p>
              <button type="button" className="secondary-button" onClick={() => onNavigate?.('browse')}>Cancel</button>
            </div>
          )}
          </>}

          {step === 2 && (
            <form noValidate onSubmit={continueToReview} className="equipment-borrowing-form">
              <h2>Complete Request Form</h2>
              {requestError && <p role="alert" className="equipment-request-error">{requestError}</p>}
              <div className="form-group">
                <label htmlFor="borrow-quantity">Quantity</label>
                <input
                  id="borrow-quantity"
                  type="number"
                  min="1"
                  max={equipment.availableStock}
                  step="1"
                  required
                  value={requestForm.quantity}
                  disabled={requestSubmitting}
                  onChange={(event) => setRequestForm((current) => ({ ...current, quantity: event.target.value }))}
                />
                <small>Up to {equipment.availableStock} available.</small>
              </div>
              <div className="form-group">
                <label htmlFor="intended-borrowing-date">Intended borrowing date</label>
                <input
                  id="intended-borrowing-date"
                  type="date"
                  min={localToday}
                  required
                  value={requestForm.intendedBorrowingDate}
                  disabled={requestSubmitting}
                  onChange={(event) => setRequestForm((current) => ({ ...current, intendedBorrowingDate: event.target.value }))}
                />
              </div>
              <div className="form-group">
                <label htmlFor="expected-return-date">Expected return date</label>
                <input
                  id="expected-return-date"
                  type="date"
                  min={requestForm.intendedBorrowingDate || localToday}
                  required
                  value={requestForm.expectedReturnDate}
                  disabled={requestSubmitting}
                  onChange={(event) => setRequestForm((current) => ({ ...current, expectedReturnDate: event.target.value }))}
                />
              </div>
              <div className="form-group">
                <label htmlFor="borrowing-purpose">Purpose</label>
                <textarea
                  id="borrowing-purpose"
                  required
                  rows="3"
                  value={requestForm.purpose}
                  disabled={requestSubmitting}
                  onChange={(event) => setRequestForm((current) => ({ ...current, purpose: event.target.value }))}
                />
              </div>
              <label className="equipment-agreement">
                <input
                  type="checkbox"
                  checked={requestForm.agreementAccepted}
                  disabled={requestSubmitting}
                  onChange={(event) => setRequestForm((current) => ({ ...current, agreementAccepted: event.target.checked }))}
                />
                <span>I agree to the borrowing conditions and will return the equipment by the expected return date.</span>
              </label>
              <div className="borrowing-actions">
                <button type="button" className="secondary-button" onClick={() => { setRequestError(''); setStep(1); }}>Back</button>
                <button type="button" className="secondary-button" onClick={() => onNavigate?.('browse')}>Cancel</button>
                <button type="submit" className="primary-button">Continue to Review</button>
              </div>
            </form>
          )}

          {step === 3 && (
            <section className="borrowing-review" aria-labelledby="borrowing-review-title">
              <h2 id="borrowing-review-title">Review Request</h2>
              {requestError && <p role="alert" className="equipment-request-error">{requestError}</p>}
              <div className="borrowing-review-equipment">
                {image && <img src={image} alt="" />}
                <div>
                  <h3>{equipment.name}</h3>
                  <p><strong>Equipment ID:</strong> {equipment.equipmentId}</p>
                  <p><strong>Owner:</strong> {equipment.owner || 'Owner unavailable'}</p>
                </div>
              </div>
              <dl>
                <div><dt>Quantity</dt><dd>{requestForm.quantity}</dd></div>
                <div><dt>Intended borrowing date</dt><dd>{requestForm.intendedBorrowingDate}</dd></div>
                <div><dt>Expected return date</dt><dd>{requestForm.expectedReturnDate}</dd></div>
                <div><dt>Purpose</dt><dd>{requestForm.purpose.trim()}</dd></div>
                <div><dt>Borrowing agreement</dt><dd>{requestForm.agreementAccepted ? 'Accepted' : 'Not accepted'}</dd></div>
              </dl>
              <p className="borrowing-review-notice">Your request will be sent for Admin review after confirmation.</p>
              <div className="borrowing-actions">
                <button type="button" className="secondary-button" disabled={requestSubmitting} onClick={() => { setRequestError(''); setStep(2); }}>Edit Request</button>
                <button type="button" className="secondary-button" disabled={requestSubmitting} onClick={() => onNavigate?.('browse')}>Cancel</button>
                <button type="button" className="primary-button" disabled={requestSubmitting} onClick={submitBorrowingRequest}>
                  {requestSubmitting ? 'Submitting request...' : 'Confirm Borrowing Request'}
                </button>
              </div>
            </section>
          )}
        </section>
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
        <button type="button" className="nav-item" onClick={() => onNavigate?.('home')}><HomeIcon /><span>Home</span></button>
        <button type="button" className="nav-item active" aria-current="page" onClick={() => onNavigate?.('browse')}><BrowseIcon /><span>Browse</span></button>
        <button type="button" className="nav-item" onClick={() => onNavigate?.('requests')}><RequestsIcon /><span>My Requests</span></button>
        <button type="button" className="nav-item" onClick={() => onNavigate?.('notifications')}><NotificationsIcon /><span>Notifications</span></button>
        <button type="button" className="nav-item" onClick={() => onNavigate?.('profile')}><ProfileIcon /><span>Profile</span></button>
      </nav>
    </div>
  );
}
