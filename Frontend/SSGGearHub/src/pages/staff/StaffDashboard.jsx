import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import logo from '../../assets/logo.png';
import { apiRequest, getApiErrorMessage } from '../../api';
import './Staff.css';
import './StaffQrScanner.css';

const navigation = [
    ['Dashboard', 'dashboard'],
    ['Borrowing Requests', 'request'],
    ['Borrowing Records', 'records'],
    ['Return Management', 'return'],
    ['QR Handover', 'qr'],
    ['Notifications', 'bell'],
];

const iconShapes = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    request: <><path d="M7 3h10v18H7z" /><path d="M10 7h4M10 11h4M10 15h4" /></>,
    records: <><path d="M4 7h16v13H4zM8 7V4h8v3" /><path d="M8 12h8M8 16h5" /></>,
    return: <><path d="M4 12h14" /><path d="m10 8-4 4 4 4" /><path d="M18 7v10" /></>,
    qr: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v2M17 20h4M20 18v3" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    switchAccount: <><path d="m16 3 4 4-4 4" /><path d="M4 7h16" /><path d="m8 21-4-4 4-4" /><path d="M4 17h16" /></>,
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
    check: <path d="m5 12 4 4L19 6" />,
};

const Icon = ({ name, size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {iconShapes[name]}
    </svg>
);

const isDateInRange = (date, start, end) => date >= start && date <= end;
const formatDateLabel = (value) => {
    if (!value || Number.isNaN(new Date(`${value}T00:00:00`).getTime())) return 'Date unavailable';
    const parts = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
        .formatToParts(new Date(`${value}T00:00:00`));
    const part = (type) => parts.find((item) => item.type === type).value;
    return `${part('day')} ${part('month')} ${part('year')}`;
};

const formatDateRange = (start, end) => {
    if (!start || !end) return 'All dates';

    const startDate = new Date(`${start}T00:00:00`);
    const endDate = new Date(`${end}T00:00:00`);
    const sameMonth = startDate.getMonth() === endDate.getMonth()
        && startDate.getFullYear() === endDate.getFullYear();

    if (start === end) return formatDateLabel(start);

    return sameMonth
        ? `${startDate.getDate()}–${endDate.getDate()} ${formatDateLabel(end).split(' ').slice(1).join(' ')}`
        : `${formatDateLabel(start)} – ${formatDateLabel(end)}`;
};

const formatDateTimeLabel = (value) => {
    const date = value ? new Date(value) : null;
    if (!date || Number.isNaN(date.getTime())) return 'Date unavailable';
    return new Intl.DateTimeFormat('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
};

const dateOnly = (value) => {
    const date = value ? String(value).slice(0, 10) : '';
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '';
};
const todayDateOnly = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
};

const mapRequestForStaff = (request, equipmentNames) => {
    const item = request || {};
    const requestedAt = dateOnly(item.submittedAt);
    const borrowAt = dateOnly(item.intendedBorrowingDate);
    const dueAt = dateOnly(item.expectedReturnDate);
    const equipmentName = equipmentNames.get(item.equipmentId);

    return {
        ...item,
        id: item.requestId,
        student: item.studentName || item.student || 'Student name unavailable',
        studentId: item.studentId || 'Student ID unavailable',
        equipment: equipmentName || (item.equipmentId
            ? `Equipment ID ${item.equipmentId}`
            : 'Equipment identifier unavailable'),
        requested: requestedAt ? formatDateLabel(requestedAt) : 'Date unavailable',
        requestedAt,
        period: borrowAt && dueAt ? formatDateRange(borrowAt, dueAt) : 'Date unavailable',
        borrowAt,
        dueAt,
        due: dueAt ? formatDateLabel(dueAt) : 'Date unavailable',
        status: typeof item.status === 'string' && item.status.trim()
            ? item.status
            : 'Status unavailable',
        purpose: item.purpose || 'Purpose unavailable',
    };
};

const fetchStaffRequests = async (token) => {
    const [requestsResult, equipmentResult] = await Promise.allSettled([
        apiRequest('/borrowing-requests/admin/all', { token }),
        apiRequest('/equipment'),
    ]);

    if (requestsResult.status === 'rejected') throw requestsResult.reason;
    if (!Array.isArray(requestsResult.value)) {
        throw new Error('The borrowing request service returned an invalid response.');
    }

    const equipmentNames = new Map(
        (equipmentResult.status === 'fulfilled' && Array.isArray(equipmentResult.value)
            ? equipmentResult.value
            : [])
            .filter((equipment) => equipment?.equipmentId && equipment?.name)
            .map((equipment) => [equipment.equipmentId, equipment.name]),
    );

    return {
        equipmentNames,
        requests: requestsResult.value.map((request) => mapRequestForStaff(request, equipmentNames)),
    };
};

const getRequestActionErrorMessage = (error, actionLabel) => {
    const message = getApiErrorMessage(error);
    if (message === 'Request failed (401).') {
        return 'Your Staff session is invalid or expired. Sign in again.';
    }
    if (message === 'Request failed (403).') {
        return `Your account is not authorized to perform this ${actionLabel}.`;
    }
    if (message === 'Request failed (400).') {
        return `The server rejected this ${actionLabel}. Review the request status and try again.`;
    }
    if (message === 'Request failed (404).') {
        return 'This borrowing request could not be found. The request list will be refreshed.';
    }
    if (message === 'Request failed (409).') {
        return `This request changed before the ${actionLabel} could complete. Review its refreshed status before trying again.`;
    }
    return message;
};

const getQrActionErrorMessage = (error, actionLabel) => {
    const message = getApiErrorMessage(error);
    if (message === 'Request failed (400).') {
        return 'This QR code is invalid, expired, already used, or the request is no longer eligible.';
    }
    if (message === 'Request failed (401).') return 'Your Staff session is invalid or expired. Sign in again.';
    if (message === 'Request failed (403).') return 'Your account is not authorized to verify or release equipment.';
    if (message === 'Request failed (404).') return 'The borrowing request could not be found.';
    if (message === 'Request failed (409).') return 'The request or QR changed before the action completed. Refresh the request status and scan a current QR code.';
    return `Unable to ${actionLabel}: ${message}`;
};

const Staff = ({ onNavigate, token }) => {
    const [activeSection, setActiveSection] = useState('Dashboard');
    const [requests, setRequests] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(true);
    const [requestsError, setRequestsError] = useState('');
    const [isSubmittingRequestAction, setIsSubmittingRequestAction] = useState(false);
    const [dialogError, setDialogError] = useState('');
    const [notifications, setNotifications] = useState([]);
    const [notificationsLoading, setNotificationsLoading] = useState(true);
    const [notificationsError, setNotificationsError] = useState('');
    const [notificationActionError, setNotificationActionError] = useState('');
    const [markingNotificationIds, setMarkingNotificationIds] = useState([]);
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('All');
    const [selectedRequest, setSelectedRequest] = useState('');
    const [selectedReleaseRequestId, setSelectedReleaseRequestId] = useState('');
    const [selectedReturnRequestId, setSelectedReturnRequestId] = useState('');
    const [returnInspectionByRequestId, setReturnInspectionByRequestId] = useState({});
    const [notice, setNotice] = useState('');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [requestDateRange, setRequestDateRange] = useState({ start: '', end: '' });
    const [returnDateRange, setReturnDateRange] = useState({ start: '', end: '' });
    const [dialog, setDialog] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
    const [qrToken, setQrToken] = useState('');
    const [qrVerifying, setQrVerifying] = useState(false);
    const [qrError, setQrError] = useState('');
    const [qrVerified, setQrVerified] = useState(null);
    const [qrReleaseConfirmation, setQrReleaseConfirmation] = useState(false);
    const [qrReleasing, setQrReleasing] = useState(false);
    const [qrReleaseResult, setQrReleaseResult] = useState(null);
    const [qrCameraActive, setQrCameraActive] = useState(false);
    const [qrCameraStarting, setQrCameraStarting] = useState(false);
    const [qrCameraError, setQrCameraError] = useState('');
    const accountMenuRef = useRef(null);
    const qrVideoRef = useRef(null);
    const qrStreamRef = useRef(null);
    const qrAnimationFrameRef = useRef(null);
    const qrCameraSessionRef = useRef(0);
    const qrFlowGenerationRef = useRef(0);
    const qrVerifyLockRef = useRef(false);
    const qrReleaseLockRef = useRef(false);
    const qrCameraStartLockRef = useRef(false);
    const authTokenRef = useRef(token);
    authTokenRef.current = token;
    const equipmentNamesRef = useRef(new Map());
    const requestLoadIdRef = useRef(0);
    const notificationLoadIdRef = useRef(0);
    const markingNotificationIdsRef = useRef(new Set());
    const [notificationDateRange, setNotificationDateRange] = useState(() => ({ start: todayDateOnly(), end: todayDateOnly() }));
    const notificationDefaultDateRangeRef = useRef(notificationDateRange);
    const closeDialog = useCallback(() => {
        if (isSubmittingRequestAction) return;
        setDialog(null);
        setDialogError('');
    }, [isSubmittingRequestAction]);

    const stopQrCamera = useCallback(() => {
        qrCameraSessionRef.current += 1;
        if (qrAnimationFrameRef.current !== null) {
            window.cancelAnimationFrame(qrAnimationFrameRef.current);
            qrAnimationFrameRef.current = null;
        }
        qrStreamRef.current?.getTracks().forEach((track) => track.stop());
        qrStreamRef.current = null;
        if (qrVideoRef.current) qrVideoRef.current.srcObject = null;
        setQrCameraActive(false);
    }, []);

    const clearQrSession = useCallback(() => {
        qrFlowGenerationRef.current += 1;
        stopQrCamera();
        setQrToken('');
        setQrVerified(null);
        setQrReleaseConfirmation(false);
        setQrReleaseResult(null);
        setQrError('');
        setQrCameraError('');
    }, [stopQrCamera]);

    const verifyQrToken = useCallback(async (tokenValue = qrToken) => {
        const candidate = String(tokenValue || '').trim();
        if (qrVerifyLockRef.current || qrReleaseLockRef.current) return;
        if (!/^[A-Za-z0-9_-]{43}$/.test(candidate)) {
            setQrToken('');
            setQrError('Enter a valid 43-character QR token, or scan the student QR code.');
            return;
        }

        qrVerifyLockRef.current = true;
        const flowGeneration = qrFlowGenerationRef.current;
        stopQrCamera();
        setQrToken(candidate);
        setQrError('');
        setQrVerified(null);
        setQrReleaseConfirmation(false);
        setQrReleaseResult(null);
        setQrVerifying(true);
        try {
            const result = await apiRequest('/borrowing-requests/handover-qr/verify', {
                method: 'POST',
                token,
                body: { qrToken: candidate },
            });
            if (flowGeneration !== qrFlowGenerationRef.current) return;
            if (!result?.requestId || !result.studentName || !result.equipmentName
                || !Number.isInteger(result.quantity) || result.status !== 'Approved') {
                throw new Error('The server returned incomplete or ineligible QR verification details.');
            }
            setQrVerified(result);
        } catch (error) {
            if (flowGeneration !== qrFlowGenerationRef.current) return;
            setQrToken('');
            setQrVerified(null);
            setQrError(getQrActionErrorMessage(error, 'verify this QR code'));
        } finally {
            qrVerifyLockRef.current = false;
            setQrVerifying(false);
        }
    }, [qrToken, stopQrCamera, token]);

    const startQrCamera = async () => {
        if (qrCameraActive || qrCameraStartLockRef.current || qrVerifying || qrReleasing || qrVerified) return;
        setQrCameraError('');
        setQrError('');
        if (typeof navigator.mediaDevices?.getUserMedia !== 'function') {
            setQrCameraError('Camera access is unavailable in this browser or page context. Enter the QR token manually below.');
            return;
        }
        if (typeof window.requestAnimationFrame !== 'function' || typeof document?.createElement !== 'function') {
            setQrCameraError('Camera scanning is unsupported in this browser. Enter the QR token manually below.');
            return;
        }

        qrCameraStartLockRef.current = true;
        setQrCameraStarting(true);
        const sessionId = ++qrCameraSessionRef.current;
        try {
            let decodeQr;
            try {
                ({ default: decodeQr } = await import('jsqr'));
            } catch {
                setQrCameraError('The QR decoder could not be loaded. Enter the QR token manually below.');
                return;
            }
            if (typeof decodeQr !== 'function') {
                setQrCameraError('The QR decoder is unavailable. Enter the QR token manually below.');
                return;
            }

            const scanCanvas = document.createElement('canvas');
            const scanContext = scanCanvas.getContext('2d', { willReadFrequently: true });
            if (!scanContext) {
                setQrCameraError('This browser cannot process camera frames for QR scanning. Enter the QR token manually below.');
                return;
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' } },
                audio: false,
            });
            if (sessionId !== qrCameraSessionRef.current) {
                stream.getTracks().forEach((track) => track.stop());
                return;
            }
            qrStreamRef.current = stream;
            if (!qrVideoRef.current) {
                stream.getTracks().forEach((track) => track.stop());
                qrStreamRef.current = null;
                setQrCameraError('The camera preview is unavailable. Enter the QR token manually.');
                return;
            }
            qrVideoRef.current.srcObject = stream;
            await qrVideoRef.current.play();
            if (sessionId !== qrCameraSessionRef.current) return;
            setQrCameraActive(true);

            let lastScanAt = 0;
            const scanFrame = () => {
                if (sessionId !== qrCameraSessionRef.current || !qrVideoRef.current) return;
                try {
                    const video = qrVideoRef.current;
                    const now = performance.now();
                    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
                        && video.videoWidth > 0 && video.videoHeight > 0
                        && now - lastScanAt >= 120) {
                        lastScanAt = now;
                        const scale = Math.min(1, 960 / Math.max(video.videoWidth, video.videoHeight));
                        const width = Math.max(1, Math.floor(video.videoWidth * scale));
                        const height = Math.max(1, Math.floor(video.videoHeight * scale));
                        if (scanCanvas.width !== width || scanCanvas.height !== height) {
                            scanCanvas.width = width;
                            scanCanvas.height = height;
                        }
                        scanContext.drawImage(video, 0, 0, width, height);
                        const pixels = scanContext.getImageData(0, 0, width, height);
                        const decoded = decodeQr(pixels.data, width, height, { inversionAttempts: 'dontInvert' });
                        if (decoded?.data) {
                            stopQrCamera();
                            const scannedValue = decoded.data.trim();
                            if (!/^[A-Za-z0-9_-]{43}$/.test(scannedValue)) {
                                setQrToken('');
                                setQrError('This QR code does not contain a valid GearHub handover token. Scan a current student QR or enter the token manually.');
                                return;
                            }
                            setQrToken(scannedValue);
                            void verifyQrToken(scannedValue);
                            return;
                        }
                    }
                } catch {
                    if (sessionId !== qrCameraSessionRef.current) return;
                    stopQrCamera();
                    setQrCameraError('The camera frame could not be processed. Restart the camera or enter the QR token manually.');
                    return;
                }
                if (sessionId === qrCameraSessionRef.current) {
                    qrAnimationFrameRef.current = window.requestAnimationFrame(scanFrame);
                }
            };
            qrAnimationFrameRef.current = window.requestAnimationFrame(scanFrame);
        } catch (error) {
            if (sessionId !== qrCameraSessionRef.current) return;
            stopQrCamera();
            const cameraMessage = error?.name === 'NotAllowedError' || error?.name === 'SecurityError'
                ? 'Camera permission was denied or blocked. Allow camera access, or enter the QR token manually.'
                : error?.name === 'NotFoundError' || error?.name === 'DevicesNotFoundError'
                    ? 'No camera was found. Enter the QR token manually.'
                    : error?.name === 'NotReadableError' || error?.name === 'TrackStartError'
                        ? 'The camera is already in use or could not start. Close other camera apps and try again, or enter the QR token manually.'
                    : 'Could not start the camera. Check browser permission and try again, or enter the QR token manually.';
            setQrCameraError(cameraMessage);
        } finally {
            qrCameraStartLockRef.current = false;
            setQrCameraStarting(false);
        }
    };

    const releaseVerifiedQr = async () => {
        if (!qrVerified || !qrToken || qrVerifyLockRef.current || qrReleaseLockRef.current) return;
        qrReleaseLockRef.current = true;
        const flowGeneration = qrFlowGenerationRef.current;
        setQrReleasing(true);
        setQrError('');
        try {
            const result = await apiRequest(
                `/borrowing-requests/${encodeURIComponent(qrVerified.requestId)}/release/qr`,
                { method: 'PATCH', token, body: { qrToken } },
            );
            if (flowGeneration !== qrFlowGenerationRef.current) {
                if (authTokenRef.current === token) await reloadRequests();
                return;
            }
            if (result?.requestId !== qrVerified.requestId || result.status !== 'Borrowed'
                || result.releaseMethod !== 'QR' || !result.releasedAt
                || Number.isNaN(new Date(result.releasedAt).getTime())) {
                throw new Error('The server did not confirm a completed QR handover. Check the request status before trying again.');
            }
            setQrReleaseResult(result);
            setQrToken('');
            setQrVerified(null);
            setQrReleaseConfirmation(false);
            await reloadRequests();
        } catch (error) {
            if (flowGeneration !== qrFlowGenerationRef.current) {
                if (authTokenRef.current === token) await reloadRequests();
                return;
            }
            setQrToken('');
            setQrVerified(null);
            setQrReleaseConfirmation(false);
            setQrError(getQrActionErrorMessage(error, 'complete this QR release'));
            await reloadRequests();
        } finally {
            qrReleaseLockRef.current = false;
            setQrReleasing(false);
        }
    };

    useEffect(() => {
        if (activeSection !== 'QR Handover') clearQrSession();
    }, [activeSection, clearQrSession]);

    useEffect(() => {
        clearQrSession();
        return () => {
            qrCameraSessionRef.current += 1;
            if (qrAnimationFrameRef.current !== null) window.cancelAnimationFrame(qrAnimationFrameRef.current);
            qrStreamRef.current?.getTracks().forEach((track) => track.stop());
            qrStreamRef.current = null;
        };
    }, [token, clearQrSession]);

    const reloadRequests = useCallback(async () => {
        const loadId = ++requestLoadIdRef.current;
        setRequestsLoading(true);
        setRequestsError('');

        try {
            const { equipmentNames, requests: loadedRequests } = await fetchStaffRequests(token);
            if (loadId !== requestLoadIdRef.current) return null;

            equipmentNamesRef.current = equipmentNames;
            setRequests(loadedRequests);
            setSelectedRequest((current) => (
                loadedRequests.some((request) => request.id === current)
                    ? current
                    : loadedRequests[0]?.id || ''
            ));
            setSelectedReleaseRequestId((current) => (
                loadedRequests.some((request) => request.id === current && request.status === 'Approved')
                    ? current
                    : loadedRequests.find((request) => request.status === 'Approved')?.id || ''
            ));
            setSelectedReturnRequestId((current) => (
                loadedRequests.some((request) => request.id === current && request.status === 'Return Requested')
                    ? current
                    : loadedRequests.find((request) => request.status === 'Return Requested')?.id || ''
            ));
            setDialog((current) => {
                if (!current || !['approve', 'reject', 'release', 'return'].includes(current.type)) return current;
                const refreshedRequest = loadedRequests.find((request) => request.id === current.item?.id);
                return refreshedRequest ? { ...current, item: refreshedRequest } : current;
            });
            return loadedRequests;
        } catch (requestError) {
            if (loadId !== requestLoadIdRef.current) return null;
            setRequestsError(getApiErrorMessage(requestError));
            return null;
        } finally {
            if (loadId === requestLoadIdRef.current) setRequestsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        reloadRequests();
        return () => {
            requestLoadIdRef.current += 1;
        };
    }, [reloadRequests]);

    const reloadNotifications = useCallback(async () => {
        const loadId = ++notificationLoadIdRef.current;
        setNotificationsLoading(true);
        setNotificationsError('');

        if (!token) {
            setNotifications([]);
            setNotificationsError('You are not signed in. Sign in again to load your notifications.');
            setNotificationsLoading(false);
            return null;
        }

        try {
            const result = await apiRequest('/notifications/my', { token });
            if (loadId !== notificationLoadIdRef.current) return null;
            const loadedNotifications = Array.isArray(result) ? result : [];
            setNotifications(loadedNotifications);
            const notificationDates = loadedNotifications
                .map((notification) => dateOnly(notification.createdAt))
                .filter(Boolean)
                .sort();
            const defaultDateRange = notificationDates.length
                ? { start: notificationDates[0], end: notificationDates[notificationDates.length - 1] }
                : { start: todayDateOnly(), end: todayDateOnly() };
            notificationDefaultDateRangeRef.current = defaultDateRange;
            setNotificationDateRange(defaultDateRange);
            return loadedNotifications;
        } catch (error) {
            if (loadId !== notificationLoadIdRef.current) return null;
            const message = getApiErrorMessage(error);
            const friendlyMessage = message.includes('(401)')
                ? 'Your session has expired. Sign in again to load notifications.'
                : message.includes('(403)')
                    ? 'Your account is not allowed to access these notifications.'
                    : message.includes('(404)')
                        ? 'The notifications endpoint was not found. Refresh the page or contact support.'
                        : message;
            setNotifications([]);
            setNotificationsError(friendlyMessage);
            return null;
        } finally {
            if (loadId === notificationLoadIdRef.current) setNotificationsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        reloadNotifications();
        return () => {
            notificationLoadIdRef.current += 1;
        };
    }, [reloadNotifications]);

    useEffect(() => {
        if (!isAccountMenuOpen) return undefined;

        const closeOnOutsideClick = (event) => {
            if (!accountMenuRef.current?.contains(event.target)) setIsAccountMenuOpen(false);
        };
        const closeOnEscape = (event) => {
            if (event.key === 'Escape') setIsAccountMenuOpen(false);
        };
        document.addEventListener('pointerdown', closeOnOutsideClick);
        document.addEventListener('keydown', closeOnEscape);

        return () => {
            document.removeEventListener('pointerdown', closeOnOutsideClick);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [isAccountMenuOpen]);

    const request = requests.find((item) => item.id === selectedRequest) || requests[0];
    const unreadCount = notifications.filter((item) => !item.isRead).length;

    const records = useMemo(() => requests.map((item) => {
        const borrowAt = dateOnly(item.intendedBorrowingDate);
        const expectedReturnAt = dateOnly(item.expectedReturnDate);
        const actualReturnAt = dateOnly(item.actualReturnDate);

        return {
            ...item,
            student: item.studentName || item.student || 'Student name unavailable',
            studentId: item.studentId || 'Student ID unavailable',
            equipment: item.equipment || (item.equipmentId
                ? `Equipment ID ${item.equipmentId}`
                : 'Equipment identifier unavailable'),
            borrowAt,
            borrow: borrowAt ? formatDateLabel(borrowAt) : 'Date unavailable',
            expectedReturnAt,
            expectedReturn: expectedReturnAt ? formatDateLabel(expectedReturnAt) : 'Date unavailable',
            actualReturnAt,
            actualReturn: actualReturnAt ? formatDateLabel(actualReturnAt) : '—',
            quantity: item.quantity ?? 'Quantity unavailable',
            status: typeof item.status === 'string' && item.status.trim()
                ? item.status
                : 'Status unavailable',
        };
    }), [requests]);

    const filteredRequests = useMemo(() => requests.filter((item) => {
        const statusMatch = filter === 'All' || item.status.toLowerCase().includes(filter.toLowerCase());
        const dateMatch = (!requestDateRange.start && !requestDateRange.end)
            || !item.requestedAt
            || isDateInRange(item.requestedAt, requestDateRange.start, requestDateRange.end);
        const searchMatch = `${item.id} ${item.student} ${item.studentId} ${item.equipment}`.toLowerCase().includes(query.toLowerCase());
        return statusMatch && dateMatch && searchMatch;
    }), [requests, filter, query, requestDateRange]);
    const filteredReturnRequests = useMemo(() => requests.filter((item) => {
        const statusMatch = item.status === 'Return Requested'
            && (filter === 'All' || item.status.toLowerCase().includes(filter.toLowerCase()));
        const dateMatch = (!returnDateRange.start && !returnDateRange.end)
            || !item.requestedAt
            || isDateInRange(item.requestedAt, returnDateRange.start, returnDateRange.end);
        const searchMatch = `${item.id} ${item.student} ${item.studentId} ${item.equipment}`.toLowerCase().includes(query.toLowerCase());
        return statusMatch && dateMatch && searchMatch;
    }), [requests, filter, query, returnDateRange]);

    const filteredRecords = useMemo(() => records.filter((item) => {
        const statusMatch = filter === 'All'
            || item.status.toLowerCase() === filter.toLowerCase();
        const date = activeSection === 'Return Management' ? item.expectedReturnAt : item.borrowAt;
        const dateMatch = (!dateRange.start && !dateRange.end)
            || isDateInRange(date, dateRange.start, dateRange.end);
        const searchMatch = `${item.id} ${item.student} ${item.studentId} ${item.equipment} ${item.purpose || ''}`.toLowerCase().includes(query.toLowerCase());
        return statusMatch && dateMatch && searchMatch;
    }), [records, filter, query, activeSection, dateRange]);

    const goTo = (section, selection = null) => {
        setActiveSection(section);
        setQuery('');
        setFilter('All');
        setNotice('');
        if (section === 'Borrowing Requests') setSelectedRequest(selection || requests[0]?.id || '');
        if (section === 'Borrowing Records') {
            const selectedApprovedRequest = requests.find(
                (request) => request.id === selection && request.status === 'Approved',
            );
            setSelectedReleaseRequestId(selectedApprovedRequest?.id
                || requests.find((request) => request.status === 'Approved')?.id
                || '');
        }
        if (section === 'Return Management') {
            const selectedReturnRequest = requests.find(
                (request) => request.id === selection && request.status === 'Return Requested',
            );
            setSelectedReturnRequestId(selectedReturnRequest?.id
                || requests.find((request) => request.status === 'Return Requested')?.id
                || '');
        }
    };

    const submitRequestAction = async (requestDialog) => {
        const expectedStatus = {
            release: 'Approved',
            return: 'Return Requested',
        }[requestDialog.type] || 'Pending';
        const actionLabel = {
            approve: 'approval',
            reject: 'rejection',
            release: 'release',
            return: 'return confirmation',
        }[requestDialog.type] || 'decision';
        if (isSubmittingRequestAction || requestDialog.item?.status !== expectedStatus) return;

        const rejectionMessage = rejectionReason.trim();
        const returnInspection = returnInspectionByRequestId[requestDialog.item?.id] || {};
        const returnCondition = (returnInspection.condition || '').trim();
        const inspectionNotes = (returnInspection.notes || '').trim();
        if (requestDialog.type === 'reject'
            && (rejectionMessage.length < 3 || rejectionMessage.length > 500)) {
            setDialogError('Rejection reason must be between 3 and 500 characters.');
            return;
        }
        if (requestDialog.type === 'return') {
            if (!returnCondition) {
                setDialogError('Select a return condition before confirming.');
                return;
            }
            if (returnCondition.length > 50) {
                setDialogError('Return condition must be 50 characters or fewer.');
                return;
            }
            if (inspectionNotes.length > 500) {
                setDialogError('Inspection notes must be 500 characters or fewer.');
                return;
            }
        }

        setIsSubmittingRequestAction(true);
        setDialogError('');
        setNotice('');

        try {
            const endpointAction = requestDialog.type === 'return' ? 'confirm-return' : requestDialog.type;
            const updatedRequest = await apiRequest(
                `/borrowing-requests/${encodeURIComponent(requestDialog.item.id)}/${endpointAction}`,
                {
                    method: 'PATCH',
                    token,
                    ...(requestDialog.type === 'reject'
                        ? { body: { rejectionReason: rejectionMessage } }
                        : requestDialog.type === 'return'
                            ? { body: { returnCondition, inspectionNotes } }
                        : {}),
                },
            );

            if (!updatedRequest || updatedRequest.requestId !== requestDialog.item.id) {
                throw new Error('The server returned an invalid borrowing request response.');
            }

            const mappedRequest = mapRequestForStaff(
                { ...requestDialog.item, ...updatedRequest },
                equipmentNamesRef.current,
            );
            if (requestDialog.type === 'return') {
                setReturnInspectionByRequestId((current) => {
                    const next = { ...current };
                    delete next[requestDialog.item.id];
                    return next;
                });
            }
            setRequests((current) => current.map((item) => (
                item.id === mappedRequest.id ? mappedRequest : item
            )));
            setDialog({ type: 'success' });
            const successMessage = {
                approve: `${mappedRequest.id} was approved.`,
                reject: `${mappedRequest.id} was rejected.`,
                release: `${mappedRequest.id} was released.`,
                return: `${mappedRequest.id} return was confirmed.`,
            };
            setNotice(successMessage[requestDialog.type]);
        } catch (requestError) {
            const message = getRequestActionErrorMessage(requestError, actionLabel);
            setDialogError(message);

            // Reload after every failed action so conflicts cannot be retried against stale data.
            const refreshedRequests = await reloadRequests();
            if (refreshedRequests) {
                const refreshedRequest = refreshedRequests.find(
                    (request) => request.id === requestDialog.item.id,
                );
                if (!refreshedRequest) {
                    setDialogError(`${message} This request is no longer in the current request list.`);
                } else if (refreshedRequest.status !== expectedStatus) {
                    setDialogError(`${message} Current request status: ${refreshedRequest.status}.`);
                }
            }
        } finally {
            setIsSubmittingRequestAction(false);
        }
    };

    const confirmDialog = async () => {
        if (!dialog) return;

        if (['approve', 'reject', 'release', 'return'].includes(dialog.type)) {
            await submitRequestAction(dialog);
            return;
        }

        setDialog({ type: 'success' });
    };

    const markRead = async (notificationId) => {
        if (markingNotificationIdsRef.current.has(notificationId)) return;

        markingNotificationIdsRef.current.add(notificationId);
        setMarkingNotificationIds((current) => [...current, notificationId]);
        setNotificationActionError('');

        try {
            const updatedNotification = await apiRequest(
                `/notifications/${notificationId}/read`,
                { method: 'PATCH', token },
            );
            setNotifications((current) => current.map((item) => (
                item.notificationId === notificationId
                    ? { ...item, ...(updatedNotification || {}), isRead: updatedNotification?.isRead ?? true }
                    : item
            )));
        } catch (error) {
            const message = getApiErrorMessage(error);
            const friendlyMessage = message.includes('(401)')
                ? 'Your session has expired. Sign in again before marking notifications as read.'
                : message.includes('(403)')
                    ? 'Your account is not allowed to update this notification.'
                    : message.includes('(404)')
                        ? 'This notification is no longer available. Your notifications are being refreshed.'
                        : message;
            setNotificationActionError(friendlyMessage);
            await reloadNotifications();
        } finally {
            markingNotificationIdsRef.current.delete(notificationId);
            setMarkingNotificationIds((current) => current.filter((id) => id !== notificationId));
        }
    };

    const pending = requests.filter((item) => item.status === 'Pending').length;
    const awaitingRelease = requests.filter((item) => item.status === 'Approved').length;
    const currentlyBorrowed = records.filter((item) => item.status === 'Borrowed').length;
    const awaitingInspection = records.filter((item) => item.status === 'Return Requested').length;
    const pendingRequest = requests.find((item) => item.status === 'Pending');
    const releaseRequest = requests.find((item) => item.status === 'Approved');
    const selectedReleaseRequest = requests.find(
        (item) => item.id === selectedReleaseRequestId && item.status === 'Approved',
    ) || releaseRequest;
    const selectedReturnRequest = requests.find(
        (item) => item.id === selectedReturnRequestId && item.status === 'Return Requested',
    ) || requests.find((item) => item.status === 'Return Requested');
    const selectedReturnInspectionState = selectedReturnRequest
        ? returnInspectionByRequestId[selectedReturnRequest.id] || {}
        : {};
    const selectedReturnInspection = {
        condition: selectedReturnInspectionState.condition || '',
        notes: selectedReturnInspectionState.notes || '',
    };
    const dialogReturnInspectionState = dialog?.type === 'return'
        ? returnInspectionByRequestId[dialog.item?.id] || {}
        : selectedReturnInspection;
    const dialogReturnInspection = {
        condition: dialogReturnInspectionState.condition || '',
        notes: dialogReturnInspectionState.notes || '',
    };
    const updateSelectedReturnInspection = (field, value) => {
        if (!selectedReturnRequest) return;
        setReturnInspectionByRequestId((current) => ({
            ...current,
            [selectedReturnRequest.id]: {
                ...(current[selectedReturnRequest.id] || {}),
                [field]: value,
            },
        }));
    };
    const inspectionRecord = records.find((item) => item.status === 'Return Requested');
    const requestActionCanSubmit = !requestsLoading
        && !requestsError
        && requests.some((item) => (
            item.id === dialog?.item?.id
            && item.status === ({
                release: 'Approved',
                return: 'Return Requested',
            }[dialog?.type] || 'Pending')
        ));
    const returnValidationError = !dialogReturnInspection.condition.trim()
        ? 'Select a return condition before confirming.'
        : dialogReturnInspection.condition.trim().length > 50
            ? 'Return condition must be 50 characters or fewer.'
            : dialogReturnInspection.notes.trim().length > 500
                ? 'Inspection notes must be 500 characters or fewer.'
                : '';

    return (
        <div className="staff-portal">
            <aside className="staff-sidebar">
                <div className="staff-brand">
                    <img className="staff-sidebar-logo" src={logo} alt="" />
                    <div><strong>SSG GearHub</strong><span>SSG Staff Portal</span></div>
                </div>
                <nav className="staff-navigation" aria-label="Staff navigation">
                    {navigation.map(([label, icon]) => (
                        <button key={label} type="button" className={activeSection === label ? 'active' : ''} onClick={() => goTo(label)}>
                            <Icon name={icon} />
                            <span>{label}</span>
                            {label === 'Notifications' && unreadCount > 0 && <b>{unreadCount}</b>}
                        </button>
                    ))}
                </nav>
            </aside>

            <main className="staff-main">
                <header className="staff-topbar">
                    <div className="staff-crumb"><span>SSG Staff</span><span>›</span><strong>{activeSection}</strong></div>
                    <div className="staff-top-actions">
                        <button type="button" className="staff-bell" aria-label={`${unreadCount} unread notifications`} onClick={() => goTo('Notifications')}>
                            <Icon name="bell" />{unreadCount > 0 && <i>{unreadCount}</i>}
                        </button>
                        <div className="staff-account" ref={accountMenuRef}>
                            <button
                                type="button"
                                className="staff-profile"
                                aria-haspopup="menu"
                                aria-expanded={isAccountMenuOpen}
                                aria-label="SSG Staff account menu"
                                onClick={() => setIsAccountMenuOpen((isOpen) => !isOpen)}
                            >
                                <span className="staff-avatar">S</span>
                                <span><strong>SSG Staff</strong><small>Operations staff</small></span>
                                <Icon name="chevron" size={12} />
                            </button>
                            {isAccountMenuOpen && (
                                <div className="staff-account-dropdown" role="menu" aria-label="Account options">
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => { setIsAccountMenuOpen(false); onNavigate('switch-account'); }}
                                    >
                                        <Icon name="switchAccount" size={14} />
                                        <span>Switch Account</span>
                                    </button>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => { setIsAccountMenuOpen(false); onNavigate('logout'); }}
                                    >
                                        <Icon name="logout" size={14} />
                                        <span>Log Out</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <div className="staff-content">
                    {notice && <p className="staff-notice" role="status">{notice}</p>}
                    {activeSection === 'QR Handover' && (
                        <>
                            <PageHeading title="QR Handover" subtitle="Verify a student’s current handover QR, then explicitly confirm physical release." />
                            <section className="staff-qr-panel" aria-labelledby="staff-qr-scan-heading">
                                <div className="staff-qr-panel-heading">
                                    <div>
                                        <h2 id="staff-qr-scan-heading">Scan student QR code</h2>
                                        <p>Verification checks the current Approved request. Equipment is recorded as Borrowed only after you confirm the physical handover.</p>
                                    </div>
                                    <span className="staff-qr-badge">Staff action</span>
                                </div>
                                <div className="staff-qr-camera">
                                    <video ref={qrVideoRef} className="staff-qr-video" muted playsInline aria-label="Camera preview for scanning the student handover QR code" />
                                    {!qrCameraActive && <div className="staff-qr-camera-placeholder">Camera preview appears here after you choose Start camera.</div>}
                                </div>
                                <div className="staff-qr-actions">
                                    <button className="staff-qr-primary" type="button" onClick={startQrCamera} disabled={qrCameraActive || qrCameraStarting || qrVerifying || qrReleasing || Boolean(qrVerified)}>
                                        {qrCameraStarting ? 'Starting camera…' : qrCameraActive ? 'Camera running' : 'Start camera'}
                                    </button>
                                    {(qrCameraActive || qrCameraStarting) && <button className="staff-qr-secondary" type="button" onClick={stopQrCamera}>Stop camera</button>}
                                </div>
                                {qrCameraError && <p className="staff-qr-message" role="status">{qrCameraError}</p>}
                                <div className="staff-qr-divider"><span>or enter the token manually</span></div>
                                <form className="staff-qr-manual" onSubmit={(event) => { event.preventDefault(); verifyQrToken(); }}>
                                    <label htmlFor="staff-qr-token">QR token</label>
                                    <input
                                        id="staff-qr-token"
                                        type="password"
                                        autoComplete="off"
                                        spellCheck="false"
                                        maxLength={43}
                                        value={qrToken}
                                        onChange={(event) => { setQrToken(event.target.value); setQrVerified(null); setQrReleaseConfirmation(false); setQrReleaseResult(null); setQrError(''); }}
                                        placeholder="Enter the token encoded in the student QR"
                                        disabled={qrVerifying || qrReleasing || Boolean(qrVerified)}
                                    />
                                    <button className="staff-qr-primary" type="submit" disabled={qrVerifying || qrReleasing || Boolean(qrVerified) || !qrToken.trim()}>
                                        {qrVerifying ? 'Verifying…' : 'Verify QR'}
                                    </button>
                                </form>
                                <p className="staff-qr-security-note">The token stays in temporary page memory and is not displayed or saved by this page. Verification alone does not release equipment.</p>
                                {qrError && <p className="staff-qr-error" role="alert">{qrError}</p>}
                            </section>

                            {qrVerified && (
                                <section className="staff-qr-panel" aria-labelledby="staff-qr-verified-heading">
                                    <div className="staff-qr-panel-heading">
                                        <div>
                                            <h2 id="staff-qr-verified-heading">Request verified</h2>
                                            <p>Confirm the student, equipment, and quantity before physically handing over the equipment.</p>
                                        </div>
                                        <Status value={qrVerified.status} />
                                    </div>
                                    <dl className="staff-qr-details">
                                        <div><dt>Request ID</dt><dd>{qrVerified.requestId}</dd></div>
                                        <div><dt>Student</dt><dd>{qrVerified.studentName}</dd></div>
                                        <div><dt>Student ID</dt><dd>{qrVerified.studentId || 'Not provided'}</dd></div>
                                        <div><dt>Equipment</dt><dd>{qrVerified.equipmentName}</dd></div>
                                        <div><dt>Quantity</dt><dd>{qrVerified.quantity}</dd></div>
                                    </dl>
                                    <div className="staff-qr-warning" role="note">Check the student’s identity and the equipment in person. A valid QR scan is not proof that equipment has been handed over.</div>
                                    {qrReleaseConfirmation ? (
                                        <div className="staff-qr-confirm" role="group" aria-label="Confirm physical equipment handover">
                                            <p>Have you physically handed the listed equipment to this student?</p>
                                            <button className="staff-qr-primary" type="button" onClick={releaseVerifiedQr} disabled={qrReleasing}>{qrReleasing ? 'Recording release…' : 'Yes, confirm physical handover'}</button>
                                            <button className="staff-qr-secondary" type="button" onClick={() => setQrReleaseConfirmation(false)} disabled={qrReleasing}>Cancel</button>
                                        </div>
                                    ) : (
                                        <div className="staff-qr-actions">
                                            <button className="staff-qr-primary" type="button" onClick={() => setQrReleaseConfirmation(true)} disabled={qrReleasing}>Confirm physical handover</button>
                                            <button className="staff-qr-secondary" type="button" onClick={clearQrSession} disabled={qrReleasing}>Cancel verification</button>
                                        </div>
                                    )}
                                </section>
                            )}

                            {qrReleaseResult && (
                                <section className="staff-qr-success" role="status" aria-live="polite">
                                    <h2>Physical handover recorded</h2>
                                    <p>Request {qrReleaseResult.requestId} is now {qrReleaseResult.status}. The server recorded the QR release at {formatDateTimeLabel(qrReleaseResult.releasedAt)}.</p>
                                    <button className="staff-qr-secondary" type="button" onClick={clearQrSession}>Scan another QR</button>
                                </section>
                            )}
                        </>
                    )}
                    {activeSection === 'Dashboard' && (
                        <>
                            <PageHeading title="Staff Dashboard" subtitle={`Welcome back, SSG Staff · Daily operations · ${formatDateLabel(todayDateOnly())}`} />
                            <section className="staff-stat-grid">
                                <Stat label="Pending requests" value={pending} detail={pendingRequest ? `${pendingRequest.student} · ${pendingRequest.id}` : 'No pending requests'} />
                                <Stat label="Awaiting release" value={awaitingRelease} detail={releaseRequest ? `${releaseRequest.student} · ${releaseRequest.id}` : 'No releases pending'} />
                                <Stat label="Currently borrowed" value={currentlyBorrowed} detail={`${awaitingInspection} return request${awaitingInspection === 1 ? '' : 's'} awaiting inspection`} />
                                <Stat label="Awaiting inspection" value={awaitingInspection} detail={inspectionRecord ? `${inspectionRecord.student} · ${inspectionRecord.id}` : 'No returns awaiting inspection'} />
                            </section>
                            <section className="staff-panel">
                                <PanelHeading title="Recent borrowing requests" action="Review requests" onAction={() => goTo('Borrowing Requests')} />
                                {requestsLoading ? (
                                    <p className="staff-table-foot" role="status">Loading borrowing requests…</p>
                                ) : requestsError ? (
                                    <>
                                        <p className="staff-table-foot" role="alert">{requestsError}</p>
                                        <button type="button" className="staff-text-action" onClick={reloadRequests}>Reload requests</button>
                                    </>
                                ) : requests.length === 0 ? (
                                    <p className="staff-table-foot" role="status">No borrowing requests are available.</p>
                                ) : (
                                    <>
                                        <RequestTable
                                            rows={requests}
                                            onSelect={(item) => goTo(item.status === 'Approved' ? 'Borrowing Records' : 'Borrowing Requests', item.id)}
                                        />
                                        <PanelFoot>Showing {requests.length} borrowing requests</PanelFoot>
                                    </>
                                )}
                            </section>
                            <div className="staff-lower-grid">
                                <section className="staff-panel">
                                    <PanelHeading title="Active borrowing and requested returns" />
                                    <div className="staff-upcoming">
                                        {records.filter((item) => ['Borrowed', 'Return Requested'].includes(item.status)).slice(0, 2).map((item) => (
                                            <button type="button" key={item.id} onClick={() => goTo('Return Management', item.id)}>
                                                <Status value={item.status} />
                                                <strong>{item.student} · {item.equipment} · Qty {item.quantity}</strong>
                                                <small>Expected return {item.expectedReturn} · Request {item.id}</small>
                                            </button>
                                        ))}
                                    </div>
                                </section>
                                <section className="staff-panel">
                                    <PanelHeading title="Quick actions" />
                                    <div className="staff-quick-actions">
                                        <button type="button" className="staff-button" onClick={() => goTo('Borrowing Requests')}>Process borrowing requests</button>
                                        <button type="button" className="staff-button" onClick={() => goTo('Borrowing Records')}>Release approved equipment</button>
                                        <button type="button" className="staff-button" onClick={() => goTo('Return Management')}>Inspect equipment returns</button>
                                        <button type="button" className="staff-button secondary" onClick={() => goTo('Notifications')}>View operational notifications</button>
                                    </div>
                                </section>
                            </div>
                        </>
                    )}

                    {activeSection === 'Borrowing Requests' && (
                        <>
                            <PageHeading title="Borrowing Requests" subtitle="Review student requests and confirm availability before approval." />
                            <Toolbar values={['All', 'Pending', 'Approved', 'Rejected']} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} dateRange={requestDateRange} setDateRange={setRequestDateRange} />
                            <section className="staff-panel">
                                {requestsLoading ? (
                                    <p className="staff-table-foot" role="status">Loading borrowing requests…</p>
                                ) : requestsError ? (
                                    <>
                                        <p className="staff-table-foot" role="alert">{requestsError}</p>
                                        <button type="button" className="staff-text-action" onClick={reloadRequests}>Reload requests</button>
                                    </>
                                ) : requests.length === 0 ? (
                                    <p className="staff-table-foot" role="status">No borrowing requests are available.</p>
                                ) : (
                                    <>
                                        <RequestTable
                                            rows={filteredRequests}
                                            onSelect={(item) => item.status === 'Approved'
                                                ? goTo('Borrowing Records', item.id)
                                                : setSelectedRequest(item.id)}
                                        />
                                        <PanelFoot>Showing {filteredRequests.length} of {requests.length} borrowing requests</PanelFoot>
                                    </>
                                )}
                            </section>
                            {request && !requestsLoading && !requestsError && filteredRequests.some((item) => item.id === request.id) && <section className="staff-panel staff-details">
                                <PanelHeading title={`Request details · ${request.id}`} status={request.status} />
                                <div className="staff-detail-grid">
                                    <Detail label="Student" value={`${request.student} · ${request.studentId}`} />
                                    <Detail label="Equipment" value={`${request.equipment} · Quantity ${request.quantity}`} />
                                    <Detail label="Borrowing date" value={formatDateLabel(request.borrowAt)} />
                                    <Detail label="Return date" value={formatDateLabel(request.dueAt)} />
                                    <Detail label="Purpose" value={request.purpose} />
                                    <Detail label="Requested on" value={formatDateTimeLabel(request.submittedAt)} />
                                    {request.rejectionReason && <Detail label="Rejection reason" value={request.rejectionReason} />}
                                </div>
                                <p className="staff-detail-hint">Verify the equipment and requested dates before approving. Rejection requires a reason visible to the student.</p>
                                <div className="staff-actions">
                                    <button type="button" className="staff-button" disabled={request.status !== 'Pending' || isSubmittingRequestAction} onClick={() => { setDialogError(''); setDialog({ type: 'approve', item: request }); }}>Approve Request</button>
                                    <button type="button" className="staff-button secondary" disabled={request.status !== 'Pending' || isSubmittingRequestAction} onClick={() => { setRejectionReason(''); setDialogError(''); setDialog({ type: 'reject', item: request }); }}>Reject Request</button>
                                </div>
                            </section>}
                        </>
                    )}

                    {activeSection === 'Borrowing Records' && (
                        <>
                            <PageHeading title="Borrowing Records / Equipment Release" subtitle="Current borrowing-request records and equipment release." />
                            <Toolbar values={['All', 'Pending', 'Approved', 'Rejected', 'Borrowed', 'Return Requested', 'Returned']} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} dateRange={dateRange} setDateRange={setDateRange} />
                            <section className="staff-panel">
                                <PanelHeading title="Approved requests awaiting release" />
                                {requestsLoading ? (
                                    <p className="staff-table-foot" role="status">Loading approved requests…</p>
                                ) : requestsError ? (
                                    <>
                                        <p className="staff-table-foot" role="alert">{requestsError}</p>
                                        <button type="button" className="staff-text-action" onClick={reloadRequests}>Reload requests</button>
                                    </>
                                ) : requests.filter((item) => item.status === 'Approved').length === 0 ? (
                                    <p className="staff-table-foot" role="status">No approved requests are awaiting release.</p>
                                ) : (
                                    <>
                                        <RequestTable
                                            rows={requests.filter((item) => item.status === 'Approved')}
                                            onSelect={(item) => setSelectedReleaseRequestId(item.id)}
                                        />
                                        <PanelFoot>
                                            {requests.filter((item) => item.status === 'Approved').length} approved request(s) awaiting release
                                        </PanelFoot>
                                    </>
                                )}
                            </section>
                            {selectedReleaseRequest && !requestsLoading && !requestsError && (
                                <section className="staff-panel staff-details">
                                    <PanelHeading
                                        title={`Ready for release · ${selectedReleaseRequest.id}`}
                                        status={selectedReleaseRequest.status}
                                    />
                                    <div className="staff-record-summary">
                                        <strong>{selectedReleaseRequest.student} · {selectedReleaseRequest.studentId}</strong>
                                        <span>{selectedReleaseRequest.equipment} · Quantity {selectedReleaseRequest.quantity}</span>
                                        <span>Borrowing: {formatDateLabel(selectedReleaseRequest.borrowAt)} · Return due: {formatDateLabel(selectedReleaseRequest.dueAt)}</span>
                                    </div>
                                    <p className="staff-detail-hint">Check student identity, quantity, accessories, and condition before handover.</p>
                                    <div className="staff-actions">
                                        <button
                                            type="button"
                                            className="staff-button"
                                            disabled={selectedReleaseRequest.status !== 'Approved' || isSubmittingRequestAction}
                                            onClick={() => {
                                                setDialogError('');
                                                setDialog({ type: 'release', item: selectedReleaseRequest });
                                            }}
                                        >
                                            Confirm Equipment Release
                                        </button>
                                    </div>
                                </section>
                            )}
                            <section className="staff-panel">
                                {requestsLoading ? (
                                    <p className="staff-table-foot" role="status">Loading borrowing records...</p>
                                ) : requestsError ? (
                                    <>
                                        <p className="staff-table-foot" role="alert">{requestsError}</p>
                                        <button type="button" className="staff-text-action" onClick={reloadRequests}>Reload records</button>
                                    </>
                                ) : (
                                    <>
                                        <RecordTable rows={filteredRecords} onSelect={(item) => setDialog({ type: 'details', item })} />
                                        <PanelFoot>Showing {filteredRecords.length} of {records.length} current borrowing-request records · Filter by status above</PanelFoot>
                                    </>
                                )}
                            </section>
                        </>
                    )}

                    {activeSection === 'Return Management' && (
                        <>
                            <PageHeading title="Return Management" subtitle="Receive equipment, inspect its condition, and confirm completed returns." />
                            <Toolbar values={['All', 'Return Requested']} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} dateRange={returnDateRange} setDateRange={setReturnDateRange} />
                            <section className="staff-panel">
                                {requestsLoading ? (
                                    <p className="staff-table-foot" role="status">Loading return requests…</p>
                                ) : requestsError ? (
                                    <>
                                        <p className="staff-table-foot" role="alert">{requestsError}</p>
                                        <button type="button" className="staff-text-action" onClick={reloadRequests}>Reload requests</button>
                                    </>
                                ) : filteredReturnRequests.length === 0 ? (
                                    <p className="staff-table-foot" role="status">No return requests match the current filters.</p>
                                ) : (
                                    <>
                                        <RequestTable
                                            rows={filteredReturnRequests}
                                            onSelect={(item) => setSelectedReturnRequestId(item.id)}
                                        />
                                        <PanelFoot>Showing {filteredReturnRequests.length} return request(s)</PanelFoot>
                                    </>
                                )}
                            </section>
                            {selectedReturnRequest
                                && !requestsLoading
                                && !requestsError
                                && filteredReturnRequests.some((item) => item.id === selectedReturnRequest.id)
                                && <section className="staff-panel staff-details">
                                <PanelHeading title={`Inspect return · ${selectedReturnRequest.id}`} status={selectedReturnRequest.status} />
                                <div className="staff-record-summary">
                                    <strong>{selectedReturnRequest.student} · {selectedReturnRequest.studentId} · {selectedReturnRequest.equipment} · Expected quantity: {selectedReturnRequest.quantity}</strong>
                                    <span>Return requested {formatDateTimeLabel(selectedReturnRequest.returnRequestedAt)} · Expected return {formatDateLabel(selectedReturnRequest.dueAt)}</span>
                                </div>
                                <fieldset className="staff-condition">
                                    <legend>Equipment condition <span>*</span></legend>
                                    {['Good', 'Damaged', 'Incomplete'].map((option) => (
                                        <button type="button" key={option} className={selectedReturnInspection.condition === option ? 'selected' : ''} onClick={() => updateSelectedReturnInspection('condition', option)} disabled={isSubmittingRequestAction}>{option}</button>
                                    ))}
                                </fieldset>
                                <label className="staff-notes-label" htmlFor="staff-return-notes">Inspection notes / remarks</label>
                                <textarea id="staff-return-notes" value={selectedReturnInspection.notes} maxLength={500} placeholder="Add inspection notes or remarks…" onChange={(event) => updateSelectedReturnInspection('notes', event.target.value)} disabled={isSubmittingRequestAction} />
                                <p className="staff-verified"><Icon name="check" /> Verify physical receipt, quantity, and accessories before confirming.</p>
                                <div className="staff-actions">
                                    <button type="button" className="staff-button" disabled={selectedReturnRequest.status !== 'Return Requested' || isSubmittingRequestAction} onClick={() => { setDialogError(''); setDialog({ type: 'return', item: selectedReturnRequest }); }}>Confirm Return</button>
                                    <span className="staff-selected-condition">Selected condition: <strong>{selectedReturnInspection.condition}</strong></span>
                                </div>
                            </section>}
                        </>
                    )}

                    {activeSection === 'Notifications' && (
                        <>
                            <PageHeading title="Staff Notifications" subtitle="Notifications for your signed-in account." />
                            <Toolbar values={['All', 'Unread', 'Read']} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} dateRange={notificationDateRange} setDateRange={setNotificationDateRange} defaultDateRange={notificationDefaultDateRangeRef.current} />
                            <div className="staff-notification-list">
                                {notificationActionError && <p role="alert">{notificationActionError}</p>}
                                {notificationsLoading && <p role="status">Loading notifications...</p>}
                                {!notificationsLoading && notificationsError && (
                                    <div role="alert">
                                        <p>{notificationsError}</p>
                                        {token && <button className="staff-button" type="button" onClick={reloadNotifications}>Retry</button>}
                                    </div>
                                )}
                                {!notificationsLoading && !notificationsError && notifications.length === 0 && (
                                    <p>No notifications yet.</p>
                                )}
                                {notificationsLoading || notificationsError ? [] : notifications
                                    .filter((item) => filter === 'All' || (filter === 'Unread' ? !item.isRead : item.isRead))
                                    .filter((item) => !notificationDateRange.start || !notificationDateRange.end || isDateInRange(dateOnly(item.createdAt), notificationDateRange.start, notificationDateRange.end))
                                    .filter((item) => `${item.title} ${item.message}`.toLowerCase().includes(query.toLowerCase()))
                                    .map((item) => (
                                        <article className={`staff-notification ${!item.isRead ? 'unread' : ''}`} key={item.notificationId}>
                                            <div>
                                                <div className="staff-notification-title"><h2>{item.title}</h2><Status value={item.isRead ? 'Read' : 'Unread'} /></div>
                                                <p>{item.message}</p><small>{formatDateTimeLabel(item.createdAt)}</small>
                                                {!item.isRead && <button className="staff-text-action" type="button" disabled={markingNotificationIds.includes(item.notificationId)} onClick={() => markRead(item.notificationId)}>{markingNotificationIds.includes(item.notificationId) ? 'Marking as read...' : 'Mark as read'}</button>}
                                            </div>
                                        </article>
                                    ))}
                                {!notificationsLoading && !notificationsError && notifications.length > 0 && notifications.filter((item) => filter === 'All' || (filter === 'Unread' ? !item.isRead : item.isRead)).filter((item) => !notificationDateRange.start || !notificationDateRange.end || isDateInRange(dateOnly(item.createdAt), notificationDateRange.start, notificationDateRange.end)).filter((item) => `${item.title} ${item.message}`.toLowerCase().includes(query.toLowerCase())).length === 0 && (
                                    <p>No notifications match these filters.</p>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </main>
            <StaffDialog
                dialog={dialog}
                onClose={closeDialog}
                onConfirm={confirmDialog}
                rejectionReason={rejectionReason}
                setRejectionReason={setRejectionReason}
                condition={dialogReturnInspection.condition}
                notes={dialogReturnInspection.notes}
                dialogError={dialogError}
                isSubmitting={isSubmittingRequestAction}
                requestActionCanSubmit={requestActionCanSubmit}
                returnValidationError={returnValidationError}
            />
        </div>
    );
};

const StaffDialog = ({
    dialog,
    onClose,
    onConfirm,
    rejectionReason,
    setRejectionReason,
    condition,
    notes,
    dialogError,
    isSubmitting,
    requestActionCanSubmit,
    returnValidationError,
}) => {
    const dialogRef = useRef(null);

    useEffect(() => {
        if (!dialog) return undefined;

        const previousFocus = document.activeElement;
        const firstButton = dialogRef.current?.querySelector('button:not(:disabled)');
        firstButton?.focus();

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            previousFocus?.focus?.();
        };
    }, [dialog, onClose]);

    if (!dialog) return null;

    const item = dialog.item;
    const isSuccess = dialog.type === 'success';
    const isDetails = dialog.type === 'details';
    let title = 'Operation completed';
    let meta = '';
    let confirmLabel = 'Confirm';
    let content = <p className="staff-modal-copy">The transaction has been updated.</p>;

    if (dialog.type === 'approve') {
        title = 'Approve borrowing request?';
        meta = `${item.id} · ${item.student} · ${item.studentId}\n${item.equipment} · Quantity ${item.quantity} · ${item.period}`;
        confirmLabel = 'Confirm Approval';
        content = <p className="staff-modal-copy">This request will move to the equipment release queue.</p>;
    } else if (dialog.type === 'reject') {
        title = 'Reject borrowing request?';
        meta = `${item.id} · ${item.student} · ${item.equipment}`;
        confirmLabel = 'Confirm Rejection';
        content = (
            <div className="staff-modal-rejection">
                <strong>Rejection reason <span>*</span></strong>
                <p>Select a rejection reason</p>
                <div className="staff-rejection-options">
                    {['Equipment unavailable', 'Schedule conflict', 'Incomplete request details'].map((reason) => (
                        <button
                            type="button"
                            key={reason}
                            aria-pressed={rejectionReason === reason}
                            className={rejectionReason === reason ? 'selected' : ''}
                            onClick={() => setRejectionReason(reason)}
                        >
                            {reason}
                        </button>
                    ))}
                </div>
                <p className="staff-modal-error" role="status">
                    {rejectionReason ? 'The student will receive this reason.' : 'Choose a reason before confirming. The student will receive this reason.'}
                </p>
            </div>
        );
    } else if (dialog.type === 'release') {
        title = 'Confirm equipment handover?';
        meta = `${item.id} · ${item.student} · ${item.studentId}\n${item.equipment} · Quantity ${item.quantity} · Return due ${item.due}`;
        confirmLabel = `Release ${item.equipment}`;
        content = <p className="staff-modal-copy">By confirming, you verify student identity and hand over the {item.equipment.toLowerCase()} and its accessories in good condition.</p>;
    } else if (dialog.type === 'return') {
        title = 'Confirm inspected return?';
        meta = `${item.id} · ${item.student} · ${item.equipment} · Quantity ${item.quantity}`;
        confirmLabel = 'Confirm Return';
        content = (
            <div className="staff-modal-return">
                <span>Recorded condition</span>
                <strong>{condition}</strong>
                <p>{notes.trim() || 'No inspection notes provided.'}</p>
                <small>Confirm only after physical receipt and inspection. This completes the return and updates the transaction.</small>
            </div>
        );
    } else if (isDetails) {
        title = 'Borrowing transaction details';
        content = (
            <>
                <p className="staff-modal-subtitle">Operational record · Equipment information is view-only.</p>
                <div className="staff-modal-record">
                    <strong>{item.student} · {item.studentId}</strong>
                    <span>{item.equipment} · Quantity {item.quantity}</span>
                    <span>Borrowing {item.borrow} · Expected return {item.expectedReturn}</span>
                    <span>Actual return {item.actualReturn}</span>
                    <span>Status · {item.status}</span>
                </div>
                <p className="staff-modal-note">No inventory, penalty, account, or system management is available to SSG Staff.</p>
            </>
        );
    }

    return (
        <div
            className="staff-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section ref={dialogRef} className={`staff-modal ${isSuccess ? 'success' : ''}`} role="dialog" aria-modal="true" aria-labelledby="staff-modal-title" tabIndex="-1">
                <h2 id="staff-modal-title">{title}</h2>
                {meta && <p className="staff-modal-meta">{meta}</p>}
                <div className="staff-modal-content">
                    {content}
                    {dialogError && <p className="staff-modal-error" role="alert">{dialogError}</p>}
                    {dialog.type === 'return' && returnValidationError && (
                        <p className="staff-modal-error" role="status">{returnValidationError}</p>
                    )}
                </div>
                {isSuccess || isDetails ? (
                    <div className="staff-modal-actions single">
                        <button type="button" className="staff-button" onClick={onClose}>{isSuccess ? 'Done' : 'Close'}</button>
                    </div>
                ) : (
                    <div className="staff-modal-actions">
                        <button type="button" className="staff-modal-cancel" onClick={onClose} disabled={isSubmitting}>Cancel</button>
                        <button
                            type="button"
                            className="staff-button"
                            disabled={isSubmitting
                                || (['approve', 'reject', 'release'].includes(dialog.type) && !requestActionCanSubmit)
                                || (dialog.type === 'return' && (!requestActionCanSubmit || returnValidationError))
                                || (dialog.type === 'reject' && rejectionReason.trim().length < 3)
                                || (dialog.type === 'reject' && rejectionReason.trim().length > 500)}
                            onClick={onConfirm}
                        >
                            {isSubmitting ? 'Submitting…' : confirmLabel}
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
};

const PageHeading = ({ title, subtitle }) => <div className="staff-page-heading"><h1>{title}</h1><p>{subtitle}</p></div>;
const Stat = ({ label, value, detail }) => <article className="staff-stat"><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
const PanelFoot = ({ children }) => <p className="staff-table-foot">{children}</p>;

const PanelHeading = ({ title, action, onAction, status }) => (
    <div className="staff-panel-heading">
        <h2>{title}</h2>
        {status && <Status value={status} />}
        {action && <button className="staff-button" type="button" onClick={onAction}>{action}</button>}
    </div>
);

const Status = ({ value }) => <span className={`staff-status ${value.toLowerCase().replaceAll(/[^a-z]+/g, '-')}`}>{value}</span>;

const Toolbar = ({ values, filter, setFilter, query, setQuery, dateRange, setDateRange, defaultDateRange }) => (
    <div className="staff-toolbar">
        <div className="staff-tabs" role="group" aria-label="Filter list">
            {values.map((value) => <button key={value} type="button" className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value}</button>)}
        </div>
        <label className="staff-search"><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search requests..." /></label>
        <DateRangePicker startDate={dateRange.start} endDate={dateRange.end} onApply={setDateRange} defaultRange={defaultDateRange} />
    </div>
);

const DateRangePicker = ({ startDate, endDate, onApply, defaultRange = { start: '', end: '' } }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [draftStart, setDraftStart] = useState(startDate);
    const [draftEnd, setDraftEnd] = useState(endDate);
    const isValid = draftStart && draftEnd && draftStart <= draftEnd;

    const openPicker = () => {
        setDraftStart(startDate);
        setDraftEnd(endDate);
        setIsOpen((current) => !current);
    };

    const applyRange = () => {
        if (!isValid) return;
        onApply({ start: draftStart, end: draftEnd });
        setIsOpen(false);
    };

    const resetRange = () => {
        setDraftStart(defaultRange.start);
        setDraftEnd(defaultRange.end);
        onApply(defaultRange);
        setIsOpen(false);
    };

    return (
        <div className="staff-date-control">
            <button
                className="staff-date"
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="dialog"
                onClick={openPicker}
            >
                <Icon name="calendar" />
                <span>{formatDateRange(startDate, endDate)}</span>
            </button>
            {isOpen && (
                <div className="staff-date-popover" role="dialog" aria-label="Choose date range">
                    <strong className="staff-date-title">Choose date range</strong>
                    <label>
                        From
                        <input type="date" value={draftStart} max={draftEnd || undefined} onChange={(event) => setDraftStart(event.target.value)} />
                    </label>
                    <label>
                        To
                        <input type="date" value={draftEnd} min={draftStart || undefined} onChange={(event) => setDraftEnd(event.target.value)} />
                    </label>
                    {!isValid && <p className="staff-date-error" role="alert">Choose a valid start and end date.</p>}
                    <div className="staff-date-actions">
                        <button type="button" className="staff-date-reset" onClick={resetRange}>Reset</button>
                        <button type="button" className="staff-date-cancel" onClick={() => setIsOpen(false)}>Cancel</button>
                        <button type="button" className="staff-date-apply" disabled={!isValid} onClick={applyRange}>Apply</button>
                    </div>
                </div>
            )}
        </div>
    );
};

const Detail = ({ label, value }) => <div className="staff-detail"><span>{label}</span><strong>{value}</strong></div>;

const RequestTable = ({ rows, onSelect }) => (
    <div className="staff-table-scroll">
        <table className="staff-table">
            <thead><tr><th>Request ID</th><th>Student / ID</th><th>Equipment</th><th>Requested</th><th>Borrow / Return</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{rows.map((item) => (
                <tr key={item.id}>
                    <td><strong>{item.id}</strong></td><td><strong>{item.student}</strong><small>{item.studentId}</small></td>
                    <td>{item.equipment} · {item.quantity}</td><td>{item.requested}</td><td>{item.period}</td><td><Status value={item.status} /></td>
                    <td><button className="staff-row-button" type="button" onClick={() => onSelect(item)}>{item.status === 'Approved' ? 'View Release' : 'View Details'}</button></td>
                </tr>
            ))}{rows.length === 0 && <tr><td className="staff-empty-cell" colSpan="7">No requests match this search.</td></tr>}</tbody>
        </table>
    </div>
);

const RecordTable = ({ rows, onSelect }) => (
    <div className="staff-table-scroll">
        <table className="staff-table">
            <thead><tr><th>Request ID</th><th>Student / User ID</th><th>Equipment / Qty</th><th>Borrowing date</th><th>Expected return</th><th>Actual return</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{rows.map((item) => (
                <tr key={item.id}>
                    <td><strong>{item.id || 'Request ID unavailable'}</strong></td><td><strong>{item.student}</strong><small>{item.studentId}</small></td>
                    <td>{item.equipment} · {item.quantity}</td><td>{item.borrow}</td><td>{item.expectedReturn}</td><td>{item.actualReturn}</td><td><Status value={item.status} /></td>
                    <td><button className="staff-row-button" type="button" onClick={() => onSelect(item)}>View Record</button></td>
                </tr>
            ))}{rows.length === 0 && <tr><td className="staff-empty-cell" colSpan="8">No records match this search.</td></tr>}</tbody>
        </table>
    </div>
);

export default Staff;
