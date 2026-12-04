import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ProjectorImage from '../assets/Projector.svg';
import LaptopImage from '../assets/Laptop.svg';
import CameraImage from '../assets/Camera.svg';
import ExtensionCordImage from '../assets/Extension Cord.svg';

// SVG Icons
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const BrowseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const RequestsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);

const NotificationsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>
);

const ProfileIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const equipmentOwner = 'SSG';

const initialEquipmentData = [
  {
    id: 1,
    name: 'Projector',
    category: 'Audio-Visual',
    status: 'Available',
    totalStock: 5,
    quantity: 5,
    description: 'Sonic PA503HD projector.',
    imageUrl: ProjectorImage,
  },
  {
    id: 2,
    name: 'Laptop',
    category: 'Computing',
    status: 'Available',
    totalStock: 5,
    quantity: 2,
    description: 'Dell Latitude 5420 laptop.',
    imageUrl: LaptopImage,
  },
  {
    id: 3,
    name: 'Camera',
    category: 'Media',
    status: 'Available',
    totalStock: 5,
    quantity: 1,
    description: 'Canon EOS 250D camera.',
    imageUrl: CameraImage,
  },
  {
    id: 4,
    name: 'Extension Cord',
    category: 'Accessory',
    status: 'Available',
    totalStock: 5,
    quantity: 7,
    description: 'Belkin 8-outlet extension cord.',
    imageUrl: ExtensionCordImage,
  },
];

export default function BrowseEquipment({
  onNavigate,
  onNavigateToRequests,
  onSubmitRequest,
  user,
  submittedRequest
}) {
  const [activeFilter, setActiveFilter] = useState('Available');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [completeRequestOpen, setCompleteRequestOpen] = useState(false);
  const [reviewRequestOpen, setReviewRequestOpen] = useState(false);
  const [requestSubmittedOpen, setRequestSubmittedOpen] = useState(false);
  const [requestSubmittedAt, setRequestSubmittedAt] = useState(null);
  const [requestSubmittedId, setRequestSubmittedId] = useState('');
  const [, setSubmissionClockTick] = useState(0);
  const [requestFormValues, setRequestFormValues] = useState({});
  const [quantityError, setQuantityError] = useState('');
  const contentAreaRef = useRef(null);
  const browseScrollPosition = useRef(0);

  useEffect(() => {
    if (!requestSubmittedOpen) return undefined;
    const intervalId = window.setInterval(() => {
      setSubmissionClockTick((tick) => tick + 1);
    }, 30000);
    return () => window.clearInterval(intervalId);
  }, [requestSubmittedOpen]);

  const filters = ['All', 'Available', 'Borrowed', 'Repair'];

  useLayoutEffect(() => {
    if (contentAreaRef.current) {
      contentAreaRef.current.scrollTop = selectedEquipment
        ? 0
        : browseScrollPosition.current;
    }
  }, [selectedEquipment]);

  const openEquipmentDetails = (equipment) => {
    browseScrollPosition.current = contentAreaRef.current?.scrollTop ?? 0;
    setSelectedEquipment(equipment);
  };

  const closeEquipmentDetails = () => {
    setCompleteRequestOpen(false);
    setReviewRequestOpen(false);
    setRequestSubmittedOpen(false);
    setQuantityError('');
    setSelectedEquipment(null);
  };

  const openCompleteRequestForm = () => {
    if (!selectedEquipment) return;

    setRequestFormValues((currentValues) => {
      if (currentValues[selectedEquipment.id]) return currentValues;

      const today = new Date();
      const borrowingDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
      ].join('-');
      const returnDate = new Date(today);
      returnDate.setDate(returnDate.getDate() + 1);
      const expectedReturnDate = [
        returnDate.getFullYear(),
        String(returnDate.getMonth() + 1).padStart(2, '0'),
        String(returnDate.getDate()).padStart(2, '0'),
      ].join('-');

      return {
        ...currentValues,
        [selectedEquipment.id]: {
          quantity: '1',
          borrowingDate,
          expectedReturnDate,
          purpose: '',
        },
      };
    });
    setQuantityError('');
    setCompleteRequestOpen(true);
  };

  const closeCompleteRequestForm = () => {
    setQuantityError('');
    setReviewRequestOpen(false);
    setRequestSubmittedOpen(false);
    setCompleteRequestOpen(false);
  };

  const closeReviewRequest = () => {
    setReviewRequestOpen(false);
    setRequestSubmittedOpen(false);
    setCompleteRequestOpen(true);
  };

  const editReviewRequest = () => {
    setReviewRequestOpen(false);
    setRequestSubmittedOpen(false);
    setCompleteRequestOpen(true);
  };

  const closeRequestSubmitted = () => {
    setRequestSubmittedOpen(false);
    setReviewRequestOpen(true);
  };

  const submitRequest = () => {
    if (selectedEquipment && currentRequestValues) {
      const submittedAt = new Date().toISOString();
      const submittedId = `REQ-${new Date(submittedAt).getFullYear()}-${String(new Date(submittedAt).getTime()).slice(-6).padStart(6, '0')}`;
      setRequestSubmittedAt(submittedAt);
      setRequestSubmittedId(submittedId);
      onSubmitRequest?.({
        id: submittedId,
        submittedAt,
        approvalCountdownStartedAt: submittedAt,
        status: 'Pending Review',
        equipmentId: selectedEquipment.id,
        equipmentName: selectedEquipment.name,
        equipmentImageUrl: selectedEquipment.imageUrl,
        category: selectedEquipment.category,
        owner: equipmentOwner,
        quantity: Number(currentRequestValues.quantity),
        borrowingDate: currentRequestValues.borrowingDate,
        expectedReturnDate: currentRequestValues.expectedReturnDate,
        purpose: currentRequestValues.purpose,
        requesterUserId: user?.id || user?.studentId || user?.email || user?.fullName?.trim() || '',
        requesterName: user?.fullName?.trim() || '',
        requesterStudentId: user?.studentId?.trim() || '',
        requesterEmail: user?.email || '',
      });
    }
    setReviewRequestOpen(false);
    setCompleteRequestOpen(false);
    setRequestSubmittedOpen(true);
  };

  const viewRequestDetails = () => {
    if (onNavigateToRequests) {
      onNavigateToRequests('Pending');
    } else {
      onNavigate?.('requests');
    }
  };

  const updateRequestFormValue = (field, value) => {
    if (!selectedEquipment) return;

    setRequestFormValues((currentValues) => ({
      ...currentValues,
      [selectedEquipment.id]: {
        ...currentValues[selectedEquipment.id],
        [field]: value,
      },
    }));

    if (field === 'quantity') {
      const quantity = Number(value);
      if (value === '') {
        setQuantityError('Enter a positive whole number.');
      } else if (!Number.isInteger(quantity) || quantity < 1) {
        setQuantityError('Enter a positive whole number.');
      } else if (selectedEquipment.quantity !== undefined &&
        quantity > selectedEquipment.quantity) {
        setQuantityError(
          `Quantity cannot exceed the ${selectedEquipment.quantity} available units.`
        );
      } else {
        setQuantityError('');
      }
    }
  };

  const getRequestFormValues = () => (
    requestFormValues[selectedEquipment?.id] ?? {
      quantity: '1',
      borrowingDate: '',
      expectedReturnDate: '',
      purpose: '',
    }
  );

  const filteredEquipment = initialEquipmentData.filter((item) => {
    const matchesFilter =
      activeFilter === 'All' ? true : item.status.toLowerCase() === activeFilter.toLowerCase();
    const matchesQuery =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesQuery;
  });
  const currentRequestValues = selectedEquipment
    ? getRequestFormValues()
    : null;
  const submittedStatus = submittedRequest?.id === requestSubmittedId
    ? submittedRequest.status
    : 'Pending Review';
  const todayDateValue = (() => {
    const today = new Date();
    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');
  })();

  const formatRequestDate = (dateValue) => {
    if (!dateValue) return '';
    const [year, month, day] = dateValue.split('-').map(Number);
    if (!year || !month || !day) return dateValue;
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(year, month - 1, day));
  };

  const formatSubmittedExact = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const dateText = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
    const timeText = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
    return `${dateText} • ${timeText}`;
  };

  const formatSubmittedRelative = (timestamp) => {
    if (!timestamp) return '';
    const elapsedMinutes = Math.max(
      0,
      Math.floor((new Date().getTime() - new Date(timestamp).getTime()) / 60000)
    );
    if (elapsedMinutes < 1) return 'Submitted just now';
    if (elapsedMinutes < 60) {
      return `Submitted ${elapsedMinutes} minute${elapsedMinutes === 1 ? '' : 's'} ago`;
    }
    const elapsedHours = Math.floor(elapsedMinutes / 60);
    if (elapsedHours < 24) {
      return `Submitted ${elapsedHours} hour${elapsedHours === 1 ? '' : 's'} ago`;
    }
    const elapsedDays = Math.floor(elapsedHours / 24);
    return `Submitted ${elapsedDays} day${elapsedDays === 1 ? '' : 's'} ago`;
  };

  const submitRequestReview = (event) => {
    event.preventDefault();

    if (!selectedEquipment || !currentRequestValues) return;

    const quantity = Number(currentRequestValues.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      setQuantityError('Enter a positive whole number.');
      return;
    }

    if (quantity > selectedEquipment.quantity) {
      setQuantityError(
        `Quantity cannot exceed the ${selectedEquipment.quantity} available units.`
      );
      return;
    }

    setQuantityError('');
    setCompleteRequestOpen(false);
    setReviewRequestOpen(true);
  };

  return (
    <div className={`mobile-container browse-page${selectedEquipment ? ' is-request-entry' : ''}${completeRequestOpen ? ' is-complete-request' : ''}${reviewRequestOpen ? ' is-review-request' : ''}${requestSubmittedOpen ? ' is-request-submitted' : ''}`}>
      {/* Main Content Area */}
      <main
        ref={contentAreaRef}
        className={`content-area${selectedEquipment ? ' request-entry-view' : ''}${completeRequestOpen ? ' complete-request-view' : ''}${reviewRequestOpen ? ' review-request-view' : ''}${requestSubmittedOpen ? ' request-submitted-view' : ''}`}
      >
        {selectedEquipment && requestSubmittedOpen ? (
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
        ) : selectedEquipment && reviewRequestOpen ? (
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
        ) : selectedEquipment && completeRequestOpen ? (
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
        ) : selectedEquipment ? (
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
        ) : (
          <>
            {/* =========================================================
                BROWSE EQUIPMENT SECTION
            ========================================================= */}
            {/* Page Title & Subtitle */}
            <section className="header-section">
              <h1 className="page-title">Browse Equipment</h1>
              <p className="page-subtitle">Snapshot as of 15 Sep 2026</p>
            </section>

            {/* Search Bar */}
            <div className="search-bar">
              <SearchIcon />
              <input
                type="text"
                className="search-input"
                placeholder="Search equipment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter Pills */}
            <div className="filter-chips">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`chip-button ${activeFilter === filter ? 'active' : ''}`}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Equipment List */}
            <div className="equipment-list">
              {filteredEquipment.map((item) => (
                <article key={item.id} className="equipment-card">
                  <div className="card-top">
                    <div className="image-container">
                      <img src={item.imageUrl} alt={item.name} className="product-thumb" />
                    </div>
                    <div className="card-info">
                      <h2 className="item-name">{item.name}</h2>
                      <span className="item-category">{item.category}</span>
                      <div className="badge-row">
                        <span className="status-badge available">{item.status}</span>
                        <span className="quantity-count">{item.quantity} available</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="browse-details-button"
                    onClick={() => openEquipmentDetails(item)}
                  >
                    View Details
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Bottom Navigation */}
      {!selectedEquipment && <nav className="bottom-nav">
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('home')}
        >
          <HomeIcon />
          <span>Home</span>
        </button>
        <button
          type="button"
          className="nav-item active"
          aria-current="page"
        >
          <BrowseIcon />
          <span>Browse</span>
        </button>
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('requests')}
        >
          <RequestsIcon />
          <span>My Requests</span>
        </button>
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('notifications')}
        >
          <NotificationsIcon />
          <span>Notifications</span>
        </button>
        <button
          type="button"
          className="nav-item"
          onClick={() => onNavigate?.('profile')}
        >
          <ProfileIcon />
          <span>Profile</span>
        </button>
      </nav>}
    </div>
  );
}
