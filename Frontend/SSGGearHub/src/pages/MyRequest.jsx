import { useRef, useState } from 'react';
import PendingRequests from './components/PendingRequests';
import ActiveBorrowings from './components/ActiveBorrowings';
import BorrowingAgreement from './components/BorrowingAgreement';
import ReturnPending from './components/ReturnPending';
import RequestHistory from './components/RequestHistory';

const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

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
    <polyline points="10 9 9 9 8 9" />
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

const MoreOptionsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="5" cy="12" r="1.75" />
    <circle cx="12" cy="12" r="1.75" />
    <circle cx="19" cy="12" r="1.75" />
  </svg>
);

const ApprovedDetailIcon = ({ name }) => {
  const paths = {
    calendar: (
      <>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </>
    ),
    purpose: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </>
    ),
    owner: (
      <>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </>
    ),
    time: (
      <>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </>
    )
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
};

const initialRequestsData = [];

const filters = ['Pending', 'Active Borrowings', 'Return Pending', 'History'];

export default function MyRequest({
  onNavigate,
  submittedRequest,
  onUpdateSubmittedRequest,
  initialFilter = 'Pending',
}) {
  const [activeFilter, setActiveFilter] = useState(initialFilter);
  const [selectedPendingRequest, setSelectedPendingRequest] = useState(null);
  const [selectedActiveRequest, setSelectedActiveRequest] = useState(null);
  const [selectedReturnPendingRequestId, setSelectedReturnPendingRequestId] = useState(null);
  const [showBorrowingAgreement, setShowBorrowingAgreement] = useState(false);
  const [showAgreementConfirmed, setShowAgreementConfirmed] = useState(false);
  const [showRequestReturn, setShowRequestReturn] = useState(false);
  const [showRequestSubmitted, setShowRequestSubmitted] = useState(false);
  const [showReturnStatus, setShowReturnStatus] = useState(false);
  const [agreementCheckboxChecked, setAgreementCheckboxChecked] = useState(false);
  const [historyReturnFilter, setHistoryReturnFilter] = useState(null);
  const [selectedHistoryRequestId, setSelectedHistoryRequestId] = useState(null);
  const [showEquipmentReturned, setShowEquipmentReturned] = useState(false);
  const [showAfterReturn, setShowAfterReturn] = useState(false);
  const [showSubmittedFeedback, setShowSubmittedFeedback] = useState(false);
  const [borrowingRating, setBorrowingRating] = useState(0);
  const [equipmentRating, setEquipmentRating] = useState(0);
  const [feedbackComments, setFeedbackComments] = useState('');
  const returnCompletionStartedFor = useRef(null);
  const allRequests = [
    ...initialRequestsData,
    ...(submittedRequest ? [submittedRequest] : []),
  ];
  const selectedReturnPendingRequest = allRequests.find(
    (request) => request.id === selectedReturnPendingRequestId
  ) || null;
  const selectedHistoryRequest = allRequests.find(
    (request) => request.id === selectedHistoryRequestId
  ) || null;
  const isReturnPendingView =
    activeFilter === 'Return Pending' &&
    !selectedActiveRequest &&
    !selectedPendingRequest &&
    !selectedReturnPendingRequest;
  const isHistoryRequest = (request) =>
    ['Completed', 'Returned'].includes(request.status);
  const isReturnPendingStatus = (status) =>
    ['Return Pending', 'Awaiting Physical Return'].includes(status);
  const filteredRequests = allRequests.filter((request) => {
    if (activeFilter === 'History') return isHistoryRequest(request);
    if (activeFilter === 'Return Pending') return isReturnPendingStatus(request.status);
    if (request.id === submittedRequest?.id) {
      return activeFilter === 'Pending'
        ? request.status === 'Pending Review'
        : activeFilter === 'Active Borrowings' &&
          (request.status === 'Approved' || request.status === 'Awaiting Release');
    }
    return request.categoryTab === activeFilter;
  });
  const pendingRequestCount = allRequests.filter(
    (request) => request.status === 'Pending Review'
  ).length;
  const activeRequestCount = allRequests.filter(
    (request) => ['Approved', 'Awaiting Release', 'Active Borrowing'].includes(request.status)
  ).length;
  const returnPendingRequestCount = allRequests.filter(
    (request) => isReturnPendingStatus(request.status)
  ).length;
  const pendingDetailsRequest = submittedRequest?.id === selectedPendingRequest?.id
    ? submittedRequest
    : selectedPendingRequest;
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

  const formatHistoryDate = (dateValue) => {
    if (!dateValue) return 'Not provided';
    const dateParts = dateValue.split('-').map(Number);
    if (dateParts.length === 3 && dateParts.every(Number.isFinite)) {
      return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date(dateParts[0], dateParts[1] - 1, dateParts[2]));
    }
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return dateValue;
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  };

  const formatHistoryRequestDate = (timestamp) => {
    if (!timestamp) return 'Not provided';
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return timestamp;
    const dateText = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
    const timeText = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
    return `${dateText} · ${timeText}`;
  };

  const formatApprovedDate = (dateValue) => {
    if (!dateValue) return '';
    const dateParts = dateValue.split('-').map(Number);
    if (dateParts.length === 3 && dateParts.every(Number.isFinite)) {
      return new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(dateParts[0], dateParts[1] - 1, dateParts[2]));
    }
    return formatRequestDate(dateValue);
  };

  const formatApprovedTimestamp = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return timestamp;
    const dateText = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
    const timeText = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
    return `${dateText} · ${timeText}`;
  };

  const formatReturnRecord = (value, timestamp) => {
    if (timestamp) return formatApprovedTimestamp(timestamp) || timestamp;
    return value || 'Not yet recorded';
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

  const closeActiveDetails = () => {
    setSelectedActiveRequest(null);
    setActiveFilter('Active Borrowings');
  };

  const returnToActiveBorrowings = () => {
    if (
      selectedActiveRequest?.status === 'Awaiting Release' &&
      !selectedActiveRequest.handoverStartedAt
    ) {
      onUpdateSubmittedRequest({
        ...selectedActiveRequest,
        handoverStartedAt: new Date().toISOString(),
      });
    }

    setShowAgreementConfirmed(false);
    setShowBorrowingAgreement(false);
    setShowRequestReturn(false);
    setShowRequestSubmitted(false);
    setShowReturnStatus(false);
    setSelectedReturnPendingRequestId(null);
    setSelectedActiveRequest(null);
    setActiveFilter('Active Borrowings');
  };

  const selectRequestFilter = (filter) => {
    setSelectedPendingRequest(null);
    setSelectedActiveRequest(null);
    setSelectedReturnPendingRequestId(null);
    setSelectedHistoryRequestId(null);
    setShowEquipmentReturned(false);
    setShowAfterReturn(false);
    setShowSubmittedFeedback(false);
    setShowBorrowingAgreement(false);
    setShowAgreementConfirmed(false);
    setShowRequestReturn(false);
    setShowRequestSubmitted(false);
    setShowReturnStatus(false);
    setHistoryReturnFilter(null);
    setActiveFilter(filter);
  };

  const acceptBorrowingAgreement = () => {
    if (
      !agreementCheckboxChecked ||
      !selectedActiveRequest ||
      selectedActiveRequest.status !== 'Approved' ||
      selectedActiveRequest.agreementAccepted
    ) {
      return;
    }

    const updatedRequest = {
      ...selectedActiveRequest,
      status: 'Awaiting Release',
      agreementAccepted: true,
      agreementAcceptedAt: new Date().toISOString(),
    };

    onUpdateSubmittedRequest(updatedRequest);
    setSelectedActiveRequest(updatedRequest);
    setShowBorrowingAgreement(false);
    setShowAgreementConfirmed(true);
  };

  const openHistory = (returnFilter = null) => {
    setSelectedPendingRequest(null);
    setSelectedActiveRequest(null);
    setSelectedReturnPendingRequestId(null);
    setSelectedHistoryRequestId(null);
    setShowEquipmentReturned(false);
    setShowAfterReturn(false);
    setShowSubmittedFeedback(false);
    setShowBorrowingAgreement(false);
    setShowAgreementConfirmed(false);
    setShowRequestReturn(false);
    setShowRequestSubmitted(false);
    setShowReturnStatus(false);
    setHistoryReturnFilter(returnFilter);
    setActiveFilter('History');
  };

  const submitReturnRequest = () => {
    if (!selectedReturnPendingRequest) return;

    if (!selectedReturnPendingRequest.returnSubmittedAt) {
      onUpdateSubmittedRequest({
        ...selectedReturnPendingRequest,
        returnSubmittedAt: new Date().toISOString(),
      });
    }

    setShowRequestSubmitted(true);
  };

  const startReturnCompletion = () => {
    if (!selectedReturnPendingRequest) return;

    if (returnCompletionStartedFor.current === selectedReturnPendingRequest.id) return;

    if (['Completed', 'Returned'].includes(selectedReturnPendingRequest.status)) {
      onNavigate?.('home');
      return;
    }

    const storedDeadline = selectedReturnPendingRequest.returnCompletionDeadline;
    const parsedDeadline = storedDeadline ? new Date(storedDeadline).getTime() : NaN;
    const returnCompletionDeadline = Number.isNaN(parsedDeadline)
      ? new Date(new Date().getTime() + 20000).toISOString()
      : storedDeadline;

    returnCompletionStartedFor.current = selectedReturnPendingRequest.id;
    onUpdateSubmittedRequest({
      ...selectedReturnPendingRequest,
      status: 'Awaiting Physical Return',
      returnCompletionDeadline,
    });
    onNavigate?.('home');
  };

  const submitBorrowingFeedback = (event) => {
    event.preventDefault();
    if (selectedHistoryRequest && submittedRequest?.id === selectedHistoryRequest.id) {
      onUpdateSubmittedRequest({
        ...selectedHistoryRequest,
        borrowingFeedback: {
          borrowingRating,
          equipmentRating,
          comments: feedbackComments.trim(),
          submittedAt: new Date().toISOString(),
        },
      });
    }
    setShowAfterReturn(false);
    setShowSubmittedFeedback(true);
  };

  const renderFeedbackStars = (currentRating, onSelect, groupLabel) => (
    <div className="after-return-star-row" role="radiogroup" aria-label={groupLabel}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= currentRating;
        return (
          <button
            key={star}
            type="button"
            className={`after-return-star-button${isFilled ? ' filled' : ''}`}
            onClick={() => onSelect(star === currentRating ? 0 : star)}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            aria-checked={isFilled}
            role="radio"
          >
            <svg viewBox="0 0 24 24" fill={isFilled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </button>
        );
      })}
    </div>
  );

  const requestFilterGrid = (
    <section className="filter-grid" aria-label="Filter requests">
      {filters.map((filter) => (
        <button
          key={filter}
          type="button"
          className={`filter-pill${activeFilter === filter ? ' active' : ''}`}
          aria-pressed={activeFilter === filter}
          onClick={() => selectRequestFilter(filter)}
        >
          {filter}
        </button>
      ))}
    </section>
  );

  const requestHistoryProps = {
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
  };

  const returnPendingProps = {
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
  };

  const borrowingAgreementProps = {
    selectedReturnPendingRequest,
    formatApprovedDate,
    formatApprovedTimestamp,
    selectedActiveRequest,
    returnToActiveBorrowings,
    agreementCheckboxChecked,
    setAgreementCheckboxChecked,
    acceptBorrowingAgreement,
  };

  const activeBorrowingsProps = {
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
  };

  const pendingRequestsProps = {
    pendingDetailsRequest,
    formatSubmittedExact,
    formatRequestDate,
    setSelectedPendingRequest,
    filteredRequests,
    activeFilter,
    submittedRequest,
    formatSubmittedRelative,
  };

  return (
    <div className={`mobile-container my-request-page approved-details-container${selectedActiveRequest ? ' is-approved-details' : ''}${showRequestReturn ? ' is-return-equipment' : ''}${showRequestSubmitted ? ' is-request-submitted' : ''}${showReturnStatus ? ' is-return-status' : ''}${showEquipmentReturned ? ' is-equipment-returned' : ''}${showAfterReturn ? ' is-after-return' : ''}${showSubmittedFeedback ? ' is-submitted-feedback' : ''}${selectedHistoryRequest && !showEquipmentReturned && !showAfterReturn && !showSubmittedFeedback ? ' is-history-details' : ''}${activeFilter === 'History' ? ' my-requests-history-container' : ''}${isReturnPendingView ? ' return-pending-section' : ''}`}>
      <header className={`top-header${selectedActiveRequest || showRequestReturn || showRequestSubmitted || showReturnStatus || selectedHistoryRequest ? ' approved-details-top-header' : ''}`}>
        <button
          type="button"
          className="back-button"
          aria-label={showSubmittedFeedback
            ? 'Back to Give Feedback'
            : showAfterReturn
              ? 'Back to History Details'
            : showEquipmentReturned
              ? 'Back to History'
            : selectedHistoryRequest
              ? 'Back to Equipment Returned'
            : showReturnStatus
            ? 'Back to Request Submitted'
            : showRequestSubmitted
              ? 'Back to Return Equipment'
            : showRequestReturn || showAgreementConfirmed || (showBorrowingAgreement && selectedReturnPendingRequest)
            ? 'Back to request details'
            : showBorrowingAgreement
              ? 'Back to approved request details'
              : selectedReturnPendingRequest
                ? 'Back to Return Pending'
              : selectedActiveRequest || historyReturnFilter === 'Active Borrowings'
                ? 'Back to Active Borrowings'
                : selectedPendingRequest ? 'Back to Pending Requests' : 'Go back'}
          onClick={() => {
            if (showSubmittedFeedback) {
              setShowSubmittedFeedback(false);
              setShowAfterReturn(true);
            } else if (showAfterReturn) {
              setShowAfterReturn(false);
            } else if (showEquipmentReturned) {
              setSelectedHistoryRequestId(null);
              setShowEquipmentReturned(false);
              setActiveFilter('History');
            } else if (selectedHistoryRequest) {
              setShowEquipmentReturned(true);
            } else if (showReturnStatus) {
              setShowReturnStatus(false);
            } else if (showRequestSubmitted) {
              setShowRequestSubmitted(false);
            } else if (showRequestReturn) {
              setShowRequestReturn(false);
            } else if (showAgreementConfirmed) {
              setShowAgreementConfirmed(false);
              setShowBorrowingAgreement(false);
            } else if (showBorrowingAgreement) {
              setShowBorrowingAgreement(false);
            } else if (selectedReturnPendingRequest) {
              setSelectedReturnPendingRequestId(null);
            } else if (selectedActiveRequest) {
              closeActiveDetails();
            } else if (selectedPendingRequest) {
              setSelectedPendingRequest(null);
            } else if (historyReturnFilter) {
              setActiveFilter(historyReturnFilter);
              setHistoryReturnFilter(null);
            } else {
              onNavigate?.('home');
            }
          }}
        >
          <BackIcon />
        </button>
        <h1 className="header-title">
          {showSubmittedFeedback
            ? ''
            : showAfterReturn
            ? 'Give Feedback'
            : showEquipmentReturned
            ? 'Return Complete'
            : selectedHistoryRequest
              ? 'History Details'
            : showReturnStatus
            ? 'Request Details'
            : showRequestSubmitted
              ? 'Return Request'
            : showAgreementConfirmed
            ? 'Agreement Confirmed'
            : showRequestReturn
              ? 'Request Return'
              : showBorrowingAgreement
                ? 'Borrowing Agreement'
                : selectedActiveRequest || selectedReturnPendingRequest
                  ? 'Request Details'
                  : 'My Requests'}
        </h1>
        {selectedActiveRequest && !showBorrowingAgreement && !showAgreementConfirmed && (
          <button type="button" className="approved-details-more-button" aria-label="More options">
            <MoreOptionsIcon />
          </button>
        )}
      </header>

      <main className={`content-area${activeFilter === 'History' ? ' my-requests-history-content' : ''}`}>
        {/* =========================================================
            MY REQUESTS MAIN SECTION
        ========================================================= */}
        {showSubmittedFeedback && selectedHistoryRequest ? (
          <RequestHistory view="submitted-feedback" viewProps={requestHistoryProps} />
        ) : showAfterReturn && selectedHistoryRequest ? (
          <RequestHistory view="after-return" viewProps={requestHistoryProps} />
        ) : showEquipmentReturned && selectedHistoryRequest ? (
          <RequestHistory view="equipment-returned" viewProps={requestHistoryProps} />
        ) : selectedHistoryRequest ? (
          <RequestHistory view="history-details" viewProps={requestHistoryProps} />
        ) :
        showReturnStatus && selectedReturnPendingRequest ? (
          <ReturnPending view="return-status" viewProps={returnPendingProps} />
        ) : showRequestSubmitted && selectedReturnPendingRequest ? (
          <ReturnPending view="request-submitted" viewProps={returnPendingProps} />
        ) : showRequestReturn && selectedReturnPendingRequest ? (
          <ReturnPending view="request-return" viewProps={returnPendingProps} />
        ) : selectedReturnPendingRequest && showBorrowingAgreement ? (
          <BorrowingAgreement view="return-agreement" viewProps={borrowingAgreementProps} />
        ) : selectedReturnPendingRequest ? (
          <ReturnPending view="request-details" viewProps={returnPendingProps} />
        ) : isReturnPendingView ? (
          <ReturnPending view="return-pending-list" viewProps={returnPendingProps} />
        ) : selectedActiveRequest && showAgreementConfirmed ? (
          <BorrowingAgreement view="agreement-confirmed" viewProps={borrowingAgreementProps} />
        ) : selectedActiveRequest && showBorrowingAgreement ? (
          <BorrowingAgreement view="agreement" viewProps={borrowingAgreementProps} />
        ) : selectedActiveRequest ? (
          /* Navigation and view-switching logic for Active Borrowings details */
          <ActiveBorrowings view="approved-details" viewProps={activeBorrowingsProps} />
        ) : selectedPendingRequest ? (
          /* Navigation or view-switching logic between the Pending Request list and details */
          <PendingRequests view="pending-details" viewProps={pendingRequestsProps} />
        ) : (
          <>
            {requestFilterGrid}

            {activeFilter === 'History' ? (
              <RequestHistory view="history-list" viewProps={requestHistoryProps} />
            ) : activeFilter === 'Active Borrowings' ? (
              <ActiveBorrowings view="active-list" viewProps={activeBorrowingsProps} />
            ) : (
              <PendingRequests view="pending-list" viewProps={pendingRequestsProps} />
            )}
          </>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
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
          className="nav-item"
          onClick={() => onNavigate?.('browse')}
        >
          <BrowseIcon />
          <span>Browse</span>
        </button>
        <button
          type="button"
          className="nav-item active"
          aria-current="page"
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
      </nav>
    </div>
  );
}
