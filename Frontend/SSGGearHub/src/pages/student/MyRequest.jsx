import { useState, useEffect, useRef } from 'react';
import { apiRequest, getApiErrorMessage } from '../../api';
import QRCode from 'qrcode';
import StudentStatusBar from './StudentStatusBar';
import StudentBottomNav from './StudentBottomNav';
import EquipmentImage from './EquipmentImage';
import ProjectorImage from '../../assets/projector.svg';
import LaptopImage from '../../assets/Laptop.svg';
import CameraImage from '../../assets/Camera.svg';
import ExtensionCordImage from '../../assets/Extension Cord.svg';
import './StudentFeedback.css';

const FEEDBACK_EQUIPMENT_IMAGES = [
  { keyword: 'projector', image: ProjectorImage },
  { keyword: 'laptop', image: LaptopImage },
  { keyword: 'camera', image: CameraImage },
  { keyword: 'extension cord', image: ExtensionCordImage },
];

function getFeedbackEquipmentImage(name) {
  const normalizedName = (name || '').toLowerCase();
  return FEEDBACK_EQUIPMENT_IMAGES.find(({ keyword }) => normalizedName.includes(keyword))?.image || '';
}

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

// Maps backend status values to the existing filter tabs
function statusToTab(status) {
  switch (status) {
    case 'Pending':   return 'Pending';
    case 'Approved':  return 'Pending';          // Approved but not yet collected
    case 'Borrowed':  return 'Active Borrowings';
    case 'Return Requested': return 'Return Pending';
    case 'Returned':  return 'History';
    case 'Rejected':  return 'History';
    default:          return 'History';
  }
}

// Maps backend status to the CSS modifier used on status-badge
function statusBadgeClass(status) {
  switch (status) {
    case 'Pending':
    case 'Approved':          return 'pending';
    case 'Borrowed':          return 'active';
    case 'Return Requested':  return 'return-pending';
    case 'Returned':          return 'returned';
    case 'Rejected':          return 'rejected';
    default:                  return 'pending';
  }
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  }).format(date);
}

function formatDateOnly(value) {
  if (!value) return '';
  // DateOnly arrives as "YYYY-MM-DD"
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
  }).format(date);
}

function getRequestStatusLabel(request) {
  if (request.status === 'Pending') return 'Pending Review';
  if (request.status === 'Approved' && !request.physicalHandoverRecorded) return 'Awaiting collection';
  return request.status || 'Status unavailable';
}

function formatRequestReference(value) {
  if (typeof value !== 'string' || !value.trim()) return 'Unavailable';
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  return isUuid ? 'Human-readable ID unavailable' : value;
}

function getRequestNextStep(request) {
  switch (request.status) {
    case 'Pending':
      return 'Your request is awaiting Admin/SSG Staff review. Wait for approval before collecting equipment.';
    case 'Approved':
      return request.physicalHandoverRecorded
        ? 'The physical handover is recorded. This request is now an active borrowing.'
        : 'Your request has been approved and remains here until SSG Staff records the physical handover.';
    case 'Borrowed':
      return 'Your equipment is currently borrowed. Submit a return request when you are ready to return it.';
    case 'Return Requested':
      return 'Your return request is awaiting physical inspection and confirmation by SSG Staff.';
    case 'Returned':
      return 'SSG Staff has confirmed the equipment return.';
    case 'Rejected':
      return request.rejectionReason
        ? `This request was not approved. Reason: ${request.rejectionReason}`
        : 'This request was not approved.';
    default:
      return 'Check the request status above for the latest information.';
  }
}

const filters = ['Pending', 'Active Borrowings', 'Return Pending', 'History'];

export default function MyRequest({ onNavigate, token, notice, user }) {
  const [requests, setRequests] = useState([]);
  const [equipmentLookup, setEquipmentLookup] = useState({ token: '', byId: {} });
  const [loadState, setLoadState] = useState('loading'); // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [activeFilter, setActiveFilter] = useState('Pending');
  const [selectedRequestId, setSelectedRequestId] = useState('');
  const fetchRequestsRef = useRef(null);
  const [returningRequestId, setReturningRequestId] = useState('');
  const [returnActionError, setReturnActionError] = useState('');
  const [returnActionNotice, setReturnActionNotice] = useState('');
  const [agreementRequestId, setAgreementRequestId] = useState('');
  const [qrByRequest, setQrByRequest] = useState({});
  const [qrLoadingId, setQrLoadingId] = useState('');
  const [qrError, setQrError] = useState('');
  const qrLock = useRef(false);
  const [studentFeedback, setStudentFeedback] = useState([]);
  const [feedbackLoadState, setFeedbackLoadState] = useState('loading');
  const [feedbackLoadError, setFeedbackLoadError] = useState('');
  const [feedbackFormRequestId, setFeedbackFormRequestId] = useState('');
  const [feedbackView, setFeedbackView] = useState('');
  const [feedbackEquipment, setFeedbackEquipment] = useState(null);
  const [feedbackRatings, setFeedbackRatings] = useState({ borrowingExperienceRating: 0, equipmentRating: 0 });
  const [feedbackComments, setFeedbackComments] = useState('');
  const [feedbackSubmitRequestId, setFeedbackSubmitRequestId] = useState('');
  const [feedbackSubmitError, setFeedbackSubmitError] = useState('');
  const feedbackFetchRef = useRef(null);
  const feedbackSubmitLock = useRef(false);

  const clearQr = (requestId) => setQrByRequest((current) => {
    if (!requestId) return {};
    const next = { ...current };
    delete next[requestId];
    return next;
  });

  useEffect(() => {
    clearQr();
    setAgreementRequestId('');
  }, [token]);

  useEffect(() => {
    const timers = Object.entries(qrByRequest).map(([requestId, qr]) => {
      const delay = Math.max(0, new Date(qr.expiresAtUtc).getTime() - Date.now());
      return window.setTimeout(() => clearQr(requestId), delay);
    });
    return () => timers.forEach(window.clearTimeout);
  }, [qrByRequest]);

  useEffect(() => {
    setQrByRequest((current) => {
      const next = { ...current };
      let changed = false;
      Object.keys(next).forEach((requestId) => {
        const request = requests.find((item) => item.requestId === requestId);
        if (!request || request.status !== 'Approved' || request.physicalHandoverRecorded) {
          delete next[requestId];
          changed = true;
        }
      });
      return changed ? next : current;
    });
  }, [requests]);

  const generateHandoverQr = async (request) => {
    if (!token || !request || request.status !== 'Approved' || !request.agreementAccepted
      || request.physicalHandoverRecorded || qrLock.current) return;
    qrLock.current = true;
    setQrLoadingId(request.requestId);
    setQrError('');
    clearQr(request.requestId);
    try {
      const result = await apiRequest(
        `/borrowing-requests/${encodeURIComponent(request.requestId)}/handover-qr`,
        { method: 'POST', token },
      );
      if (!result?.qrToken || !result?.expiresAtUtc || new Date(result.expiresAtUtc) <= new Date()) {
        throw new Error('The server returned an invalid or expired QR credential. Please try again.');
      }
      const dataUrl = await QRCode.toDataURL(result.qrToken, { width: 240, margin: 2, errorCorrectionLevel: 'M' });
      setQrByRequest((current) => ({ ...current, [request.requestId]: {
        dataUrl,
        expiresAtUtc: result.expiresAtUtc,
      } }));
    } catch (error) {
      setQrError(getApiErrorMessage(error));
    } finally {
      qrLock.current = false;
      setQrLoadingId('');
    }
  };

  useEffect(() => {
    if (!token) {
      setLoadState('error');
      setErrorMessage('You are not signed in. Please log in to view your requests.');
      return;
    }

    let cancelled = false;

    async function fetchRequests() {
      setLoadState('loading');
      setErrorMessage('');
      try {
        const data = await apiRequest('/borrowing-requests/my', { token });
        if (!cancelled) {
          setRequests(Array.isArray(data) ? data : []);
          setLoadState('success');
          return true;
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(getApiErrorMessage(err));
          setLoadState('error');
        }
        return false;
      }
      return false;
    }

    fetchRequestsRef.current = fetchRequests;
    fetchRequests();
    return () => {
      cancelled = true;
      fetchRequestsRef.current = null;
    };
  }, [token]);

  useEffect(() => {
    if (!token) return undefined;

    let cancelled = false;
    apiRequest('/equipment', { token })
      .then((items) => {
        if (cancelled || !Array.isArray(items)) return;
        const nextEquipmentById = {};
        items.forEach((item) => {
          if (item && typeof item.equipmentId === 'string') {
            nextEquipmentById[item.equipmentId] = item;
          }
        });
        setEquipmentLookup({ token, byId: nextEquipmentById });
      })
      .catch(() => {
        // Request records remain available if optional equipment details cannot load.
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    let cancelled = false;

    if (!token) {
      setStudentFeedback([]);
      setFeedbackLoadState('error');
      setFeedbackLoadError('Sign in to check your submitted feedback.');
      return undefined;
    }

    const fetchStudentFeedback = async () => {
      setFeedbackLoadState('loading');
      setFeedbackLoadError('');
      try {
        const data = await apiRequest('/feedback/my', { token });
        if (cancelled) return null;
        const feedbackItems = Array.isArray(data) ? data : [];
        setStudentFeedback(feedbackItems);
        setFeedbackLoadState('success');
        return feedbackItems;
      } catch (error) {
        if (cancelled) return null;
        setFeedbackLoadError(getApiErrorMessage(error));
        setFeedbackLoadState('error');
        return null;
      }
    };

    feedbackFetchRef.current = fetchStudentFeedback;
    fetchStudentFeedback();

    return () => {
      cancelled = true;
      feedbackFetchRef.current = null;
    };
  }, [token]);

  useEffect(() => {
    const request = requests.find((item) => item.requestId === feedbackFormRequestId);
    if (!request || !token) {
      setFeedbackEquipment(null);
      return undefined;
    }

    let cancelled = false;
    setFeedbackEquipment(null);
    apiRequest(`/equipment/${encodeURIComponent(request.equipmentId)}`, { token })
      .then((equipment) => {
        if (!cancelled) setFeedbackEquipment(equipment);
      })
      .catch(() => {
        // Keep the feedback flow available with the equipment ID if details cannot load.
      });

    return () => {
      cancelled = true;
    };
  }, [feedbackFormRequestId, requests, token]);

  const openFeedbackForm = (request) => {
    if (!request || request.status !== 'Returned' || feedbackLoadState !== 'success'
      || studentFeedback.some((entry) => entry.requestId === request.requestId)) return;
    setActiveFilter('History');
    setFeedbackFormRequestId(request.requestId);
    setFeedbackView('form');
    setFeedbackRatings({ borrowingExperienceRating: 0, equipmentRating: 0 });
    setFeedbackComments('');
    setFeedbackSubmitError('');
  };

  const closeFeedbackView = () => {
    setFeedbackView('');
    setFeedbackFormRequestId('');
    setFeedbackSubmitError('');
    setFeedbackRatings({ borrowingExperienceRating: 0, equipmentRating: 0 });
    setFeedbackComments('');
  };

  const submitStudentFeedback = async (event, request) => {
    event.preventDefault();
    if (!token || request?.status !== 'Returned' || feedbackSubmitLock.current
      || !feedbackRatings.borrowingExperienceRating || !feedbackRatings.equipmentRating) return;

    feedbackSubmitLock.current = true;
    setFeedbackSubmitRequestId(request.requestId);
    setFeedbackSubmitError('');

    try {
      const result = await apiRequest('/feedback', {
        method: 'POST',
        token,
        body: {
          requestId: request.requestId,
          borrowingExperienceRating: feedbackRatings.borrowingExperienceRating,
          equipmentRating: feedbackRatings.equipmentRating,
          comments: feedbackComments.trim() || null,
        },
      });

      if (result?.requestId !== request.requestId || !result?.feedbackId) {
        throw new Error('The server did not confirm the feedback submission. Please retry after checking your feedback history.');
      }

      setStudentFeedback((current) => (
        current.some((entry) => entry.feedbackId === result.feedbackId)
          ? current
          : [result, ...current]
      ));
      setFeedbackView('success');
    } catch (error) {
      setFeedbackSubmitError(getApiErrorMessage(error));
      if (error?.status !== 401 && error?.status !== 403) {
        const refreshedFeedback = await feedbackFetchRef.current?.();
        if (refreshedFeedback?.some((entry) => entry.requestId === request.requestId)) {
          setFeedbackSubmitError('');
          setFeedbackView('success');
        }
      }
    } finally {
      feedbackSubmitLock.current = false;
      setFeedbackSubmitRequestId('');
    }
  };

  const filteredRequests = requests.filter(
    (request) => statusToTab(request.status) === activeFilter
  );
  const equipmentById = equipmentLookup.token === token ? equipmentLookup.byId : {};
  const hasApprovedAwaitingCollection = filteredRequests.some(
    (request) => request.status === 'Approved' && !request.physicalHandoverRecorded
  );
  const helperMessage = loadState !== 'success'
    ? ''
    : activeFilter === 'Pending' && hasApprovedAwaitingCollection
      ? 'After approval, your request remains here as Awaiting collection until the equipment is physically released.'
      : activeFilter === 'Active Borrowings' && filteredRequests.length > 0
        ? 'Your equipment is currently borrowed. Submit a return request when you are ready to return it.'
        : activeFilter === 'Return Pending' && filteredRequests.length > 0
          ? 'Your return request is awaiting physical inspection and confirmation by SSG Staff.'
          : '';

  const requestReturn = async (request) => {
    if (!token || !request || request.status !== 'Borrowed' || returningRequestId) return;

    setReturningRequestId(request.requestId);
    setReturnActionError('');
    setReturnActionNotice('');
    try {
      const updatedRequest = await apiRequest(
        `/borrowing-requests/${encodeURIComponent(request.requestId)}/return-request`,
        { method: 'PATCH', token },
      );

      if (updatedRequest?.requestId !== request.requestId || updatedRequest.status !== 'Return Requested') {
        throw new Error('The server did not confirm the return request. Your request list will be refreshed.');
      }

      setRequests((current) => current.map((item) => (
        item.requestId === updatedRequest.requestId ? updatedRequest : item
      )));
      setActiveFilter('Return Pending');
      setReturnActionNotice('Return request submitted successfully.');
      await fetchRequestsRef.current?.();
    } catch (requestError) {
      setReturnActionError(getApiErrorMessage(requestError));
      if (requestError?.status !== 401 && requestError?.status !== 403) {
        await fetchRequestsRef.current?.();
      }
    } finally {
      setReturningRequestId('');
    }
  };

  return (
    <div className="mobile-container my-request-page">
      <StudentStatusBar />

      <header className={`top-header${feedbackView || selectedRequestId ? ' top-header--nested' : ''}`}>
        {(feedbackView || selectedRequestId) && <button
          type="button"
          className="back-button student-page-back-button"
          aria-label={feedbackView ? 'Back to My Requests History' : 'Back to My Requests'}
          onClick={feedbackView ? closeFeedbackView : () => setSelectedRequestId('')}
        >
          <BackIcon />
        </button>}
        <h1 className="header-title">
          {feedbackView === 'form' ? 'Give Feedback' : feedbackView === 'success' ? 'Feedback Submitted' : selectedRequestId ? 'Request details' : 'My Requests'}
        </h1>
      </header>

      <main className="content-area">
        {feedbackView ? (() => {
          const feedbackRequest = requests.find((item) => item.requestId === feedbackFormRequestId);
          if (!feedbackRequest) {
            return <p className="empty-state" role="status">This returned request is no longer available.</p>;
          }

          const equipmentName = feedbackEquipment?.name
            || feedbackRequest.equipmentName
            || feedbackRequest.equipmentId
            || 'Equipment';
          const equipmentImage = feedbackEquipment?.imageUrl || getFeedbackEquipmentImage(equipmentName);
          const returnDate = feedbackRequest.actualReturnDate
            ? formatDateOnly(feedbackRequest.actualReturnDate)
            : '';

          return (
            <section className="student-feedback-screen">
              {feedbackView === 'form' ? (
                <>
                  <article className="student-feedback-equipment-card">
                    <div className="student-feedback-equipment-image">
                      {equipmentImage && (
                        <img
                          src={equipmentImage}
                          alt={equipmentName}
                          onError={(event) => {
                            const fallbackImage = getFeedbackEquipmentImage(equipmentName);
                            if (fallbackImage && event.currentTarget.getAttribute('src') !== fallbackImage) {
                              event.currentTarget.src = fallbackImage;
                            } else {
                              event.currentTarget.hidden = true;
                            }
                          }}
                        />
                      )}
                    </div>
                    <div className="student-feedback-equipment-copy">
                      <h2>{equipmentName}</h2>
                      <span className="student-feedback-return-status">Return confirmed</span>
                      <p>{returnDate ? `Returned ${returnDate}` : 'This request was returned.'}</p>
                    </div>
                  </article>

                  <form className="student-feedback-form" onSubmit={(event) => submitStudentFeedback(event, feedbackRequest)}>
                    <fieldset className="student-feedback-rating-group">
                      <legend>Borrowing Experience <span>Required</span></legend>
                      <div className="student-feedback-stars" role="group" aria-label="Borrowing experience rating">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            type="button"
                            className={feedbackRatings.borrowingExperienceRating >= rating ? 'is-selected' : ''}
                            aria-label={`${rating} out of 5 stars`}
                            aria-pressed={feedbackRatings.borrowingExperienceRating === rating}
                            onClick={() => setFeedbackRatings((current) => ({ ...current, borrowingExperienceRating: rating }))}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                              <path d="m12 2.5 2.92 5.92 6.53.95-4.72 4.6 1.12 6.5L12 17.4l-5.85 3.08 1.12-6.5-4.72-4.6 6.53-.95L12 2.5Z" />
                            </svg>
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <fieldset className="student-feedback-rating-group">
                      <legend>Equipment Rating <span>Required</span></legend>
                      <div className="student-feedback-stars" role="group" aria-label="Equipment rating">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            type="button"
                            className={feedbackRatings.equipmentRating >= rating ? 'is-selected' : ''}
                            aria-label={`${rating} out of 5 stars`}
                            aria-pressed={feedbackRatings.equipmentRating === rating}
                            onClick={() => setFeedbackRatings((current) => ({ ...current, equipmentRating: rating }))}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                              <path d="m12 2.5 2.92 5.92 6.53.95-4.72 4.6 1.12 6.5L12 17.4l-5.85 3.08 1.12-6.5-4.72-4.6 6.53-.95L12 2.5Z" />
                            </svg>
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <label className="student-feedback-comments">
                      <span>Additional Comments <small>Optional</small></span>
                      <textarea
                        rows="4"
                        value={feedbackComments}
                        placeholder="Share any additional thoughts..."
                        onChange={(event) => setFeedbackComments(event.target.value)}
                      />
                    </label>

                    {feedbackSubmitError && <p className="student-feedback-error" role="alert">{feedbackSubmitError}</p>}

                    <button
                      type="submit"
                      className="student-feedback-submit"
                      disabled={!feedbackRatings.borrowingExperienceRating || !feedbackRatings.equipmentRating || feedbackSubmitRequestId === feedbackRequest.requestId}
                    >
                      {feedbackSubmitRequestId === feedbackRequest.requestId ? 'Submitting…' : 'Submit Feedback'}
                    </button>
                    <button type="button" className="student-feedback-cancel" onClick={closeFeedbackView}>
                      Cancel
                    </button>
                  </form>
                </>
              ) : (
                <div className="student-feedback-success-view" role="status">
                  <div className="student-feedback-thank-you-art" aria-hidden="true">
                    <svg viewBox="0 0 96 96" fill="none">
                      <circle cx="48" cy="48" r="42" fill="#FDE8E8" />
                      <path d="M32 24h24l12 12v34a5 5 0 0 1-5 5H32a5 5 0 0 1-5-5V29a5 5 0 0 1 5-5Z" fill="white" stroke="#BD1E1E" strokeWidth="3" />
                      <path d="M56 24v13h12M37 47h17M37 55h12" stroke="#BD1E1E" strokeWidth="3" strokeLinecap="round" />
                      <circle cx="61" cy="63" r="13" fill="#BD1E1E" />
                      <path d="m55 63 4 4 8-9" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m24 39 2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4Zm46-22 2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4Z" fill="#E0A626" />
                    </svg>
                  </div>
                  <h2>Thank You!</h2>
                  <p>Your feedback was submitted successfully.</p>

                  <article className="student-feedback-equipment-card">
                    <div className="student-feedback-equipment-image">
                      {equipmentImage && (
                        <img
                          src={equipmentImage}
                          alt={equipmentName}
                          onError={(event) => {
                            const fallbackImage = getFeedbackEquipmentImage(equipmentName);
                            if (fallbackImage && event.currentTarget.getAttribute('src') !== fallbackImage) {
                              event.currentTarget.src = fallbackImage;
                            } else {
                              event.currentTarget.hidden = true;
                            }
                          }}
                        />
                      )}
                    </div>
                    <div className="student-feedback-equipment-copy">
                      <h3>{equipmentName}</h3>
                      <span className="student-feedback-return-status">Return confirmed</span>
                      <p>{returnDate ? `Returned ${returnDate}` : 'This request was returned.'}</p>
                    </div>
                  </article>

                  <button type="button" className="student-feedback-submit" onClick={() => onNavigate?.('home')}>
                    Back to My Home
                  </button>
                </div>
              )}
            </section>
          );
        })() : selectedRequestId ? (() => {
          const request = requests.find((item) => item.requestId === selectedRequestId);
          if (!request) {
            return <p className="empty-state" role="status">This request is no longer available.</p>;
          }
          const equipment = equipmentById[request.equipmentId];
          const equipmentName = equipment?.name || 'Equipment details unavailable';
          const requestStatusLabel = getRequestStatusLabel(request);
          return (
            <section className="request-detail-view" aria-labelledby="request-detail-title">
              <div className="request-detail-status">
                <span className={`status-badge ${statusBadgeClass(request.status)}`}>{requestStatusLabel}</span>
                <p id="request-detail-title">{requestStatusLabel} · Request ID: {formatRequestReference(request.requestId)}</p>
              </div>

              <article className="request-detail-equipment">
                <EquipmentImage
                  name={equipment?.name || ''}
                  imageUrl={equipment?.imageUrl}
                  className="request-detail-equipment-image"
                  fallbackClassName="request-detail-equipment-image request-detail-equipment-image-fallback"
                />
                <div className="request-detail-equipment-copy">
                  <h3>{equipmentName}</h3>
                  <p>Equipment ID: {request.equipmentId || 'Unavailable'} · Owner: {equipment?.owner || 'Unavailable'}</p>
                  <strong>Quantity {request.quantity ?? 'Unavailable'}{equipment?.category ? ` · ${equipment.category}` : ''}</strong>
                </div>
              </article>

              <section className="request-detail-summary" aria-labelledby="request-summary-title">
                <h3 id="request-summary-title">Request summary</h3>
                <dl>
                  <div><dt>Request ID</dt><dd>{formatRequestReference(request.requestId)}</dd></div>
                  <div><dt>Borrower</dt><dd>{user?.fullName || user?.name || 'Student name unavailable'} · Student ID: {user?.studentId || 'Unavailable'}</dd></div>
                  <div><dt>Submitted</dt><dd>{formatDate(request.submittedAt) || 'Unavailable'}</dd></div>
                  <div><dt>Intended Borrowing Date</dt><dd>{formatDateOnly(request.intendedBorrowingDate) || 'Unavailable'}</dd></div>
                  <div><dt>Expected Return Date</dt><dd>{formatDateOnly(request.expectedReturnDate) || 'Unavailable'}</dd></div>
                  <div><dt>Purpose</dt><dd>{request.purpose || 'Not provided'}</dd></div>
                  {request.rejectionReason && <div><dt>Rejection reason</dt><dd>{request.rejectionReason}</dd></div>}
                  {request.releasedAt && <div><dt>Released</dt><dd>{formatDate(request.releasedAt)}</dd></div>}
                  {request.returnRequestedAt && <div><dt>Return requested</dt><dd>{formatDate(request.returnRequestedAt)}</dd></div>}
                  {request.actualReturnDate && <div><dt>Actual return date</dt><dd>{formatDateOnly(request.actualReturnDate)}</dd></div>}
                  {request.returnedAt && <div><dt>Return recorded</dt><dd>{formatDate(request.returnedAt)}</dd></div>}
                  {request.returnCondition && <div><dt>Return condition</dt><dd>{request.returnCondition}</dd></div>}
                  {request.inspectionNotes && <div><dt>Inspection notes</dt><dd>{request.inspectionNotes}</dd></div>}
                </dl>
              </section>

              <aside className="request-detail-next" aria-label="What happens next">
                <strong>What happens next?</strong>
                <p>{getRequestNextStep(request)}</p>
              </aside>

              <button type="button" className="request-detail-back-action" onClick={() => setSelectedRequestId('')}>
                Back to My Requests
              </button>
            </section>
          );
        })() : (
          <>
        {notice && <p className="info-note" role="status">{notice}</p>}
        {returnActionNotice && <p className="info-note" role="status">{returnActionNotice}</p>}
        {returnActionError && <p className="empty-state" role="alert">{returnActionError}</p>}
        <section className="filter-grid" aria-label="Filter requests">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`filter-pill${activeFilter === filter ? ' active' : ''}`}
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </section>

        <p className="summary-text">
          {filteredRequests.length} {activeFilter.toLowerCase()} request
          {filteredRequests.length === 1 ? '' : 's'}
        </p>

        <section className="request-list" aria-label={`${activeFilter} requests`}>
          {loadState === 'loading' && (
            <p className="empty-state">Loading requests…</p>
          )}

          {loadState === 'error' && (
            <div className="empty-state">
              <p>{errorMessage}</p>
              {token && (
                <button
                  type="button"
                  className="view-details-btn"
                  onClick={() => fetchRequestsRef.current?.()}
                  style={{ marginTop: '12px' }}
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {loadState === 'success' && filteredRequests.length === 0 && (
            <p className="empty-state">No {activeFilter.toLowerCase()} requests.</p>
          )}

          {loadState === 'success' && filteredRequests.map((request) => {
            const submittedFeedback = studentFeedback.find((entry) => entry.requestId === request.requestId);
            const equipment = equipmentById[request.equipmentId];
            const equipmentName = equipment?.name || 'Equipment details unavailable';
            return (
            <article
              key={request.requestId}
              className={`request-card${request.status === 'Borrowed' ? ' active-borrowing-card' : ''}`}
            >
              <header className="pending-request-card-header">
                <EquipmentImage
                  name={equipment?.name || ''}
                  imageUrl={equipment?.imageUrl}
                  className="pending-request-equipment-image"
                  fallbackClassName="pending-request-equipment-image pending-request-equipment-image-fallback"
                />
                <div className="pending-request-card-copy">
                  <div className="pending-request-heading-row">
                    <div className="pending-request-title-group">
                      <h2 className="request-title">{equipmentName}</h2>
                      <span className="pending-request-id">Request ID: {formatRequestReference(request.requestId)}</span>
                    </div>
                    <span className={`status-badge ${statusBadgeClass(request.status)}`}>
                      {getRequestStatusLabel(request)}
                    </span>
                  </div>
                  <p className="pending-request-quantity">
                    Quantity {request.quantity ?? 'Unavailable'}{equipment?.category ? ` · ${equipment.category}` : ''}
                  </p>
                </div>
              </header>

              <div className="pending-request-dates">
                <p className="detail-secondary">Submitted {formatDate(request.submittedAt)}</p>
                <p className="detail-secondary">
                  Intended {formatDateOnly(request.intendedBorrowingDate)}
                  {request.expectedReturnDate
                    ? ` – ${formatDateOnly(request.expectedReturnDate)}`
                    : ''}
                </p>
              </div>

              <button
                type="button"
                className="view-details-btn"
                onClick={() => setSelectedRequestId(request.requestId)}
              >
                View Details
              </button>
              {request.status === 'Returned' && (
                <section className="student-feedback-entry" aria-label={`Feedback for request ${request.requestId}`}>
                  {feedbackLoadState === 'loading' && (
                    <p className="student-feedback-message" role="status">Checking feedback status…</p>
                  )}
                  {feedbackLoadState === 'error' && (
                    <div className="student-feedback-error" role="alert">
                      <p>{feedbackLoadError}</p>
                      {token && <button type="button" onClick={() => feedbackFetchRef.current?.()}>Retry</button>}
                    </div>
                  )}
                  {feedbackLoadState === 'success' && submittedFeedback && (
                    <div className="student-feedback-submitted" role="status">
                      <strong>Feedback submitted</strong>
                      <span>{submittedFeedback.status === 'Reviewed' ? 'Reviewed by SSG.' : 'Your feedback is awaiting review.'}</span>
                    </div>
                  )}
                  {feedbackLoadState === 'success' && !submittedFeedback && (
                    <button type="button" className="student-feedback-open" onClick={() => openFeedbackForm(request)}>
                      Give Feedback
                    </button>
                  )}
                </section>
              )}
              {request.status === 'Borrowed' && (
                <button
                  type="button"
                  className="view-details-btn active-return-button"
                  disabled={Boolean(returningRequestId)}
                  onClick={() => requestReturn(request)}
                >
                  {returningRequestId === request.requestId ? 'Submitting return request...' : 'Request Return'}
                </button>
              )}
              {['Approved', 'Borrowed', 'Return Requested'].includes(request.status) && (
                <button type="button" className="view-details-btn agreement-open-button"
                  onClick={() => { setQrError(''); setAgreementRequestId(request.requestId); }}>
                  {request.status === 'Approved' ? 'View Borrowing Agreement' : 'View Borrowing Details'}
                </button>
              )}
            </article>
          );
          })}
        </section>

        {helperMessage && <p className="info-note">{helperMessage}</p>}
          </>
        )}
      </main>

      {agreementRequestId && (() => {
        const request = requests.find((item) => item.requestId === agreementRequestId);
        if (!request) return null;
        const qr = qrByRequest[request.requestId];
        const active = request.status === 'Borrowed' || request.status === 'Return Requested';
        const agreementRecorded = Boolean(request.agreementAccepted);
        return (
          <section className="student-agreement-overlay" role="dialog" aria-modal="true" aria-labelledby="student-agreement-title">
            <div className="student-agreement-sheet">
              <StudentStatusBar className="student-agreement-status-bar" />
              <header className="student-agreement-header">
                <button type="button" className="back-button" aria-label="Back to My Requests" onClick={() => setAgreementRequestId('')}><BackIcon /></button>
                <h2 id="student-agreement-title">{active ? 'Borrowing Agreement · Active' : 'Borrowing Agreement'}</h2>
              </header>
              <section className="student-agreement-card student-request-summary">
                <div><strong>{request.equipmentName || request.equipmentId}</strong><span>Qty {request.quantity} · {request.purpose}</span></div>
                <span className={`status-badge ${statusBadgeClass(request.status)}`}>{request.status}</span>
                <dl>
                  <div><dt>Request ID</dt><dd>{request.requestId}</dd></div>
                  <div><dt>Borrower</dt><dd>{user?.fullName || user?.name || 'Student account'}</dd></div>
                  <div><dt>Intended start</dt><dd>{formatDateOnly(request.intendedBorrowingDate)}</dd></div>
                  <div><dt>Due date</dt><dd>{formatDateOnly(request.expectedReturnDate)}</dd></div>
                  <div><dt>Purpose</dt><dd>{request.purpose || '—'}</dd></div>
                  <div><dt>Request date</dt><dd>{formatDate(request.submittedAt)}</dd></div>
                </dl>
              </section>
              {!active && (
                <section className="student-agreement-card student-collection-card">
                  <h3>{agreementRecorded ? 'Agreement accepted' : 'Agreement status'}</h3>
                  <p>{agreementRecorded ? `Recorded by the backend${request.agreementAcceptedAt ? ` on ${formatDate(request.agreementAcceptedAt)}` : ''}.` : 'This request has no backend-recorded agreement acceptance.'} Agreement acceptance is not physical release. Collect equipment at the SSG Office; staff must record the handover before the status becomes Borrowed.</p>
                  {request.status === 'Approved' && agreementRecorded && !request.physicalHandoverRecorded && (
                    <div className="student-collection-handover">
                      <h3>Collect at SSG Office</h3>
                      <p>Show this QR to SSG staff in person. The code expires at the time shown. A generated QR does not confirm that equipment has been released.</p>
                      <div className="student-handover-action-area">
                        {qr ? <div className="student-handover-qr"><img src={qr.dataUrl} alt="Temporary handover QR code" /><p>Expires {formatDate(qr.expiresAtUtc)}</p><button type="button" className="notification-preferences-secondary" onClick={() => generateHandoverQr(request)} disabled={Boolean(qrLoadingId)}>Refresh QR</button></div>
                          : <button type="button" className="student-primary-action" onClick={() => generateHandoverQr(request)} disabled={Boolean(qrLoadingId)}>{qrLoadingId === request.requestId ? 'Generating QR…' : 'Generate Handover QR'}</button>}
                      </div>
                      {qrError && <p className="student-qr-error" role="alert">{qrError}</p>}
                    </div>
                  )}
                </section>
              )}
              <section className="student-agreement-card">
                <h3>Your Responsibilities</h3>
                <ul><li>Use the equipment properly and only for academic purposes.</li><li>Return it on or before the scheduled due date.</li><li>Report damage, malfunction, or issues immediately.</li></ul>
              </section>
              <section className="student-agreement-card student-penalty-card">
                <h3>Possible Penalties</h3>
                <ul><li>Late return may require SSG review under the applicable policy.</li><li>Damage will be assessed by SSG before any charge.</li><li>Lost equipment may require replacement or payment based on assessed value.</li></ul>
              </section>
              <section className="student-agreement-card">
                <h3>Agreement acknowledgment</h3>
                <label className="student-agreement-acknowledgment">
                  <input type="checkbox" checked={agreementRecorded} readOnly disabled />
                  <span>{agreementRecorded ? 'I accepted the borrowing agreement when I submitted this request.' : 'No agreement acceptance is recorded for this request.'}</span>
                </label>
              </section>
              {active ? (
                <section className="student-agreement-card student-accepted-card">
                  <h3>Accepted Acknowledgment</h3>
                  <p>Agreement accepted{request.agreementAcceptedAt ? ` on ${formatDate(request.agreementAcceptedAt)}` : ''}. Active Borrowing is shown because the backend records physical handover.</p>
                  <span className="status-badge active">Physical handover recorded</span>
                </section>
              ) : null}
              {active && <button type="button" className="student-primary-action student-agreement-back-action" onClick={() => setAgreementRequestId('')}>Back to My Requests</button>}
            </div>
          </section>
        );
      })()}

      <StudentBottomNav currentPage="requests" onNavigate={onNavigate} />
    </div>
  );
}
