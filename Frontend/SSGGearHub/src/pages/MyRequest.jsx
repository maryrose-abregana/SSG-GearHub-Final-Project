import { useRef, useState } from 'react';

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
        ) : showAfterReturn && selectedHistoryRequest ? (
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
        ) : showEquipmentReturned && selectedHistoryRequest ? (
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
        ) : selectedHistoryRequest ? (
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
        ) :
        showReturnStatus && selectedReturnPendingRequest ? (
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
        ) : showRequestSubmitted && selectedReturnPendingRequest ? (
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
        ) : showRequestReturn && selectedReturnPendingRequest ? (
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
        ) : selectedReturnPendingRequest && showBorrowingAgreement ? (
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
        ) : selectedReturnPendingRequest ? (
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
        ) : isReturnPendingView ? (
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
        ) : selectedActiveRequest && showAgreementConfirmed ? (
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
        ) : selectedActiveRequest && showBorrowingAgreement ? (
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
        ) : selectedActiveRequest ? (
          /* Navigation and view-switching logic for Active Borrowings details */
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
        ) : selectedPendingRequest ? (
          /* Navigation or view-switching logic between the Pending Request list and details */
          <>
            {/* =========================================================
                PENDING REQUEST DETAILS SECTION
            ========================================================= */}
            <section className="pending-details-view" aria-labelledby="pending-details-title">
              <header className="pending-details-header">
                <h1 id="pending-details-title">Request details</h1>
                <span className={`status-badge ${pendingDetailsRequest.status === 'Approved' ? 'available' : 'pending'}`}>
                  {pendingDetailsRequest.status || 'Pending Review'}
                </span>
                <p>
                  {pendingDetailsRequest.status === 'Approved'
                    ? `${pendingDetailsRequest.id} is Approved in this frontend walkthrough.`
                    : `${pendingDetailsRequest.id} is Pending Review in this frontend walkthrough.`}
                </p>
              </header>

              <section className="pending-details-equipment">
                {pendingDetailsRequest.equipmentImageUrl && (
                  <div className="pending-details-equipment-image">
                    <img
                      src={pendingDetailsRequest.equipmentImageUrl}
                      alt={pendingDetailsRequest.equipmentName}
                    />
                  </div>
                )}
                <div className="pending-details-equipment-info">
                  <h2>{pendingDetailsRequest.equipmentName}</h2>
                  <p>Equipment ID: EQ-{String(pendingDetailsRequest.equipmentId).padStart(6, '0')} · Owner: {pendingDetailsRequest.owner || 'SSG'}</p>
                  <p>Quantity {pendingDetailsRequest.quantity} · {pendingDetailsRequest.category || 'Equipment'}</p>
                </div>
              </section>

              <section className="pending-details-summary">
                <h2>Request summary</h2>
                <dl>
                  <div>
                    <dt>Request ID</dt>
                    <dd>{pendingDetailsRequest.id}</dd>
                  </div>
                  <div>
                    <dt>Borrower</dt>
                    <dd>{pendingDetailsRequest.requesterName || 'Student'} · Student ID: {pendingDetailsRequest.requesterStudentId || 'Not provided'}</dd>
                  </div>
                  <div>
                    <dt>Submitted</dt>
                    <dd>{formatSubmittedExact(pendingDetailsRequest.submittedAt)}</dd>
                  </div>
                  <div>
                    <dt>Intended Borrowing Date</dt>
                    <dd>{formatRequestDate(pendingDetailsRequest.borrowingDate)}</dd>
                  </div>
                  <div>
                    <dt>Expected Return Date</dt>
                    <dd>{formatRequestDate(pendingDetailsRequest.expectedReturnDate)}</dd>
                  </div>
                  <div>
                    <dt>Purpose</dt>
                    <dd>{pendingDetailsRequest.purpose}</dd>
                  </div>
                </dl>
              </section>

              <section className="pending-details-notice">
                <h2>What happens next?</h2>
                <p>This frontend walkthrough automatically changes the status to Approved after 20 seconds. Equipment release still requires an admin-recorded handover.</p>
              </section>

              <button
                type="button"
                className="pending-details-back"
                onClick={() => setSelectedPendingRequest(null)}
              >
                Back to My Requests
              </button>
            </section>
          </>
        ) : (
          <>
            {requestFilterGrid}

            {activeFilter === 'History' ? (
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
            ) : activeFilter === 'Active Borrowings' ? (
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
            ) : (
              <>
                <p className="summary-text">
                  {filteredRequests.length}{' '}
                  {activeFilter.toLowerCase()} request
                  {filteredRequests.length === 1 ? '' : 's'}
                </p>

                {/* =========================================================
                    PENDING REQUEST SECTION
                ========================================================= */}
                <section className="request-list" aria-label={`${activeFilter} requests`}>
                  {activeFilter === 'Pending' && submittedRequest?.status === 'Pending Review' && (
                    <article className="request-card submitted-request-card">
                      <header className="card-header">
                        <div className="card-header-left">
                          {submittedRequest.id && <span className="request-id">{submittedRequest.id}</span>}
                          <h2 className="request-title">{submittedRequest.equipmentName}</h2>
                          <span className="status-badge pending">Pending Review</span>
                        </div>
                        {submittedRequest.equipmentImageUrl && (
                          <div className="card-thumb-wrapper">
                            <img src={submittedRequest.equipmentImageUrl} alt={submittedRequest.equipmentName} className="card-thumb" />
                          </div>
                        )}
                      </header>
                      <div className="card-details">
                        <div className="submitted-time-details">
                          <p className="detail-primary">{formatSubmittedRelative(submittedRequest.submittedAt)}</p>
                          <p className="detail-secondary">{formatSubmittedExact(submittedRequest.submittedAt)}</p>
                        </div>
                        <p className="detail-primary">Quantity {submittedRequest.quantity} · {submittedRequest.purpose}</p>
                        <p className="detail-secondary">
                          Intended {formatRequestDate(submittedRequest.borrowingDate)} – {formatRequestDate(submittedRequest.expectedReturnDate)}
                        </p>
                      </div>
                      <button type="button" className="view-details-btn" onClick={() => setSelectedPendingRequest(submittedRequest)}>
                        View Details
                      </button>
                    </article>
                  )}
                  {filteredRequests.filter((request) => request.id !== submittedRequest?.id).length > 0 ? filteredRequests.filter((request) => request.id !== submittedRequest?.id).map((request) => (
                    <article key={request.id} className="request-card">
                      <header className="card-header">
                        <div className="card-header-left">
                          <span className="request-id">{request.id}</span>
                          <h2 className="request-title">{request.title}</h2>
                          <span className="status-badge pending">{request.status}</span>
                        </div>
                      </header>
                      <button type="button" className="view-details-btn" onClick={() => console.log('Viewing details for:', request.id)}>
                        View Details
                      </button>
                    </article>
                  )                  ) : (!(activeFilter === 'Pending' && submittedRequest?.status === 'Pending Review') && (
                    <p className="empty-state">No {activeFilter.toLowerCase()} requests.</p>
                  ))}
                </section>

                <p className="info-note">
                  After the frontend approval simulation, the request moves to Active Borrowings while awaiting physical release.
                </p>
              </>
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
