import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const navigation = [
    ['Dashboard', 'dashboard'],
    ['Borrowing Requests', 'request'],
    ['Borrowing Records', 'records'],
    ['Return Management', 'return'],
    ['Notifications', 'bell'],
];

const initialRequests = [
    { id: 'REQ-2026-010', student: 'Juan Dela Cruz', studentId: '2026-001', equipment: 'Projector', quantity: 1, requested: '14 Sep 2026', requestedAt: '2026-09-14', period: '16–18 Sep 2026', borrowAt: '2026-09-16', dueAt: '2026-09-18', status: 'Pending Review', purpose: 'Class presentation' },
    { id: 'REQ-2026-011', student: 'Maria Santos', studentId: '2026-002', equipment: 'Laptop', quantity: 1, requested: '14 Sep 2026', requestedAt: '2026-09-14', period: '15–18 Sep 2026', borrowAt: '2026-09-15', dueAt: '2026-09-18', status: 'Approved', purpose: 'Student organization event' },
];

const initialRecords = [
    { id: 'REQ-2026-011', student: 'Maria Santos', studentId: '2026-002', equipment: 'Laptop', quantity: 1, borrow: '15 Sep 2026', borrowAt: '2026-09-15', due: '18 Sep 2026', dueAt: '2026-09-18', status: 'Awaiting release' },
    { id: 'BOR-2026-012', student: 'John Doe', studentId: '2026-003', equipment: 'Camera', quantity: 1, borrow: '14 Sep 2026', borrowAt: '2026-09-14', due: '18 Sep 2026', dueAt: '2026-09-18', status: 'Borrowed' },
    { id: 'BOR-2026-013', student: 'Ana Reyes', studentId: '2026-004', equipment: 'Extension cord', quantity: 1, borrow: '10 Sep 2026', borrowAt: '2026-09-10', due: '14 Sep 2026', dueAt: '2026-09-14', status: 'Overdue' },
    { id: 'BOR-2026-014', student: 'Alex Sarmiento', studentId: '2026-005', equipment: 'Tripod', quantity: 1, borrow: '10 Sep 2026', borrowAt: '2026-09-10', due: '12 Sep 2026', dueAt: '2026-09-12', status: 'Returned' },
];

const initialNotifications = [
    { id: 1, title: 'New borrowing request', description: 'Juan Dela Cruz requested Projector #01 for 16–18 Sep.', reference: 'REQ-2026-010 · 15 Sep 2026, 10:45 AM', createdAt: '2026-09-15', action: 'Review Request', target: 'Borrowing Requests', unread: true },
    { id: 2, title: 'Return ready for inspection', description: 'Ana Reyes returned Extension cord #01. Inspect before confirmation.', reference: 'BOR-2026-013 · 15 Sep 2026, 10:30 AM', createdAt: '2026-09-15', action: 'Inspect Return', target: 'Return Management', unread: true },
    { id: 3, title: 'Overdue equipment', description: 'Extension cord #01 was due on 14 Sep. Receipt recorded; inspection pending.', reference: 'BOR-2026-013 · 15 Sep 2026, 8:00 AM', createdAt: '2026-09-15', action: 'View Return', target: 'Return Management', unread: true },
    { id: 4, title: 'Approved request awaiting release', description: 'Maria Santos can collect Laptop #01 today.', reference: 'REQ-2026-011 · 14 Sep 2026, 4:20 PM', createdAt: '2026-09-14', action: 'View Release', target: 'Borrowing Records', unread: false },
    { id: 5, title: 'Return completed', description: 'Alex Sarmiento returned Tripod #01 in good condition.', reference: 'BOR-2026-014 · 12 Sep 2026, 3:10 PM', createdAt: '2026-09-12', action: 'View Return', target: 'Return Management', unread: false },
];

const iconShapes = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    request: <><path d="M7 3h10v18H7z" /><path d="M10 7h4M10 11h4M10 15h4" /></>,
    records: <><path d="M4 7h16v13H4zM8 7V4h8v3" /><path d="M8 12h8M8 16h5" /></>,
    return: <><path d="M4 12h14" /><path d="m10 8-4 4 4 4" /><path d="M18 7v10" /></>,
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
    const parts = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
        .formatToParts(new Date(`${value}T00:00:00`));
    const part = (type) => parts.find((item) => item.type === type).value;
    return `${part('day')} ${part('month')} ${part('year')}`;
};

const formatDateRange = (start, end) => {
    const startDate = new Date(`${start}T00:00:00`);
    const endDate = new Date(`${end}T00:00:00`);
    const sameMonth = startDate.getMonth() === endDate.getMonth()
        && startDate.getFullYear() === endDate.getFullYear();

    if (start === end) return formatDateLabel(start);

    return sameMonth
        ? `${startDate.getDate()}–${endDate.getDate()} ${formatDateLabel(end).split(' ').slice(1).join(' ')}`
        : `${formatDateLabel(start)} – ${formatDateLabel(end)}`;
};

const Staff = ({ onNavigate }) => {
    const [activeSection, setActiveSection] = useState('Dashboard');
    const [requests, setRequests] = useState(initialRequests);
    const [records, setRecords] = useState(initialRecords);
    const [notifications, setNotifications] = useState(initialNotifications);
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('All');
    const [selectedRequest, setSelectedRequest] = useState('REQ-2026-010');
    const [selectedRecord, setSelectedRecord] = useState('BOR-2026-013');
    const [condition, setCondition] = useState('Good');
    const [notes, setNotes] = useState('Unit received in good condition. Quantity and accessories complete.');
    const [notice, setNotice] = useState('');
    const [dateRange, setDateRange] = useState({ start: '2026-09-01', end: '2026-09-15' });
    const [dialog, setDialog] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
    const accountMenuRef = useRef(null);
    const closeDialog = useCallback(() => setDialog(null), []);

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
    const record = records.find((item) => item.id === selectedRecord) || records[0];
    const unreadCount = notifications.filter((item) => item.unread).length;

    const filteredRequests = useMemo(() => requests.filter((item) => {
        const statusMatch = filter === 'All' || item.status.toLowerCase().includes(filter.toLowerCase());
        const dateMatch = isDateInRange(item.requestedAt, dateRange.start, dateRange.end);
        const searchMatch = `${item.id} ${item.student} ${item.studentId} ${item.equipment}`.toLowerCase().includes(query.toLowerCase());
        return statusMatch && dateMatch && searchMatch;
    }), [requests, filter, query, dateRange]);

    const filteredRecords = useMemo(() => records.filter((item) => {
        const statusMatch = filter === 'All'
            || (filter === 'Inspection' ? item.status === 'Overdue' : item.status.toLowerCase().includes(filter.toLowerCase()));
        const date = activeSection === 'Return Management' ? item.dueAt : item.borrowAt;
        const dateMatch = isDateInRange(date, dateRange.start, dateRange.end);
        const searchMatch = `${item.id} ${item.student} ${item.studentId} ${item.equipment}`.toLowerCase().includes(query.toLowerCase());
        return statusMatch && dateMatch && searchMatch;
    }), [records, filter, query, activeSection, dateRange]);

    const goTo = (section, selection = null) => {
        setActiveSection(section);
        setQuery('');
        setFilter('All');
        setNotice('');
        if (section === 'Borrowing Requests') setSelectedRequest(selection || 'REQ-2026-010');
        if (section === 'Borrowing Records') setSelectedRecord(selection || 'REQ-2026-011');
        if (section === 'Return Management') setSelectedRecord(selection || 'BOR-2026-013');
    };

    const updateRequest = (id, status, reason = '') => {
        setRequests((current) => current.map((item) => item.id === id
            ? { ...item, status, ...(reason ? { rejectionReason: reason } : {}) }
            : item));
        if (status === 'Approved') {
            setRecords((current) => {
                if (current.some((item) => item.id === id)) return current;
                const approved = requests.find((item) => item.id === id);
                return approved ? [{
                    id,
                    student: approved.student,
                    studentId: approved.studentId,
                    equipment: approved.equipment,
                    quantity: approved.quantity,
                    borrow: formatDateLabel(approved.borrowAt),
                    borrowAt: approved.borrowAt,
                    due: formatDateLabel(approved.dueAt),
                    dueAt: approved.dueAt,
                    status: 'Awaiting release',
                }, ...current] : current;
            });
        }
        setNotice(`${id} marked ${status.toLowerCase()}.`);
    };

    const releaseItem = (item) => {
        if (item.status !== 'Awaiting release') return;
        setRecords((current) => current.map((recordItem) => recordItem.id === item.id
            ? { ...recordItem, status: 'Borrowed' }
            : recordItem));
        setRequests((current) => current.map((requestItem) => requestItem.id === item.id
            ? { ...requestItem, status: 'Released' }
            : requestItem));
        setNotice(`${item.id} marked as released.`);
    };

    const confirmReturn = () => {
        if (record.status === 'Returned') return;
        setRecords((current) => current.map((item) => item.id === record.id
            ? { ...item, status: 'Returned', condition, notes }
            : item));
        setNotice(`${record.id} return confirmed. Condition: ${condition.toLowerCase()}.`);
        setDialog({ type: 'success' });
    };

    const confirmDialog = () => {
        if (!dialog) return;

        if (dialog.type === 'approve') {
            updateRequest(dialog.item.id, 'Approved');
        } else if (dialog.type === 'reject') {
            if (!rejectionReason) return;
            updateRequest(dialog.item.id, 'Rejected', rejectionReason);
        } else if (dialog.type === 'release') {
            releaseItem(dialog.item);
        } else if (dialog.type === 'return') {
            confirmReturn();
            return;
        }

        setDialog({ type: 'success' });
    };

    const markRead = (id) => {
        setNotifications((current) => current.map((item) => item.id === id ? { ...item, unread: false } : item));
    };

    const pending = requests.filter((item) => item.status === 'Pending Review').length;
    const awaitingRelease = requests.filter((item) => item.status === 'Approved').length;
    const currentlyBorrowed = records.filter((item) => ['Borrowed', 'Overdue'].includes(item.status)).length;
    const awaitingInspection = records.filter((item) => item.status === 'Overdue').length;
    const pendingRequest = requests.find((item) => item.status === 'Pending Review');
    const releaseRequest = requests.find((item) => item.status === 'Approved');
    const inspectionRecord = records.find((item) => item.status === 'Overdue');

    return (
        <div className="staff-portal">
            <aside className="staff-sidebar">
                <div className="staff-brand">
                    <div className="staff-logo-mark">SSG</div>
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
                    {activeSection === 'Dashboard' && (
                        <>
                            <PageHeading title="Staff Dashboard" subtitle="Welcome back, SSG Staff · Daily operations · 15 Sep 2026" />
                            <section className="staff-stat-grid">
                                <Stat label="Pending requests" value={pending} detail={pendingRequest ? `${pendingRequest.student} · ${pendingRequest.id}` : 'No pending requests'} />
                                <Stat label="Awaiting release" value={awaitingRelease} detail={releaseRequest ? `${releaseRequest.student} · ${releaseRequest.id}` : 'No releases pending'} />
                                <Stat label="Currently borrowed" value={currentlyBorrowed} detail={`${awaitingInspection} overdue transaction${awaitingInspection === 1 ? '' : 's'}`} />
                                <Stat label="Awaiting inspection" value={awaitingInspection} detail={inspectionRecord ? `${inspectionRecord.student} · ${inspectionRecord.id}` : 'No returns awaiting inspection'} />
                            </section>
                            <section className="staff-panel">
                                <PanelHeading title="Recent borrowing requests" action="Review requests" onAction={() => goTo('Borrowing Requests')} />
                                <RequestTable
                                    rows={requests}
                                    onSelect={(item) => goTo(item.status === 'Approved' ? 'Borrowing Records' : 'Borrowing Requests', item.id)}
                                />
                                <PanelFoot>Showing {requests.length} of {requests.length} records</PanelFoot>
                            </section>
                            <div className="staff-lower-grid">
                                <section className="staff-panel">
                                    <PanelHeading title="Upcoming returns & overdue items" />
                                    <div className="staff-upcoming">
                                        {records.filter((item) => ['Overdue', 'Borrowed'].includes(item.status)).slice(0, 2).map((item) => (
                                            <button type="button" key={item.id} onClick={() => goTo('Return Management', item.id)}>
                                                {item.status === 'Overdue' && <Status value="Overdue · 1 day" />}
                                                <strong>{item.student} · {item.equipment} · Qty {item.quantity}</strong>
                                                <small>Due {item.due} · {item.status === 'Overdue' ? 'Received today · Awaiting inspection' : 'Currently borrowed'}</small>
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
                            <Toolbar values={['All', 'Pending', 'Approved', 'Rejected']} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} dateRange={dateRange} setDateRange={setDateRange} />
                            <section className="staff-panel">
                                <RequestTable
                                    rows={filteredRequests}
                                    onSelect={(item) => item.status === 'Approved'
                                        ? goTo('Borrowing Records', item.id)
                                        : setSelectedRequest(item.id)}
                                />
                                <PanelFoot>Sample transaction records · Filter by status above</PanelFoot>
                            </section>
                            {request && filteredRequests.some((item) => item.id === request.id) && <section className="staff-panel staff-details">
                                <PanelHeading title={`Request details · ${request.id}`} status={request.status} />
                                <div className="staff-detail-grid">
                                    <Detail label="Student" value={`${request.student} · ${request.studentId}`} />
                                    <Detail label="Equipment" value={`${request.equipment} · Quantity ${request.quantity}`} />
                                    <Detail label="Borrowing date" value={`${request.period.split('–')[0]} Sep 2026`} />
                                    <Detail label="Return date" value={`${request.period.split('–')[1]} · 5:00 PM`} />
                                    <Detail label="Purpose" value={request.purpose} />
                                    <Detail label="Requested on" value={`${request.requested} · 9:20 AM`} />
                                    {request.rejectionReason && <Detail label="Rejection reason" value={request.rejectionReason} />}
                                </div>
                                <p className="staff-detail-hint">Verify the equipment and requested dates before approving. Rejection requires a reason visible to the student.</p>
                                <div className="staff-actions">
                                    <button type="button" className="staff-button" disabled={request.status !== 'Pending Review'} onClick={() => setDialog({ type: 'approve', item: request })}>Approve Request</button>
                                    <button type="button" className="staff-button secondary" disabled={request.status !== 'Pending Review'} onClick={() => { setRejectionReason(''); setDialog({ type: 'reject', item: request }); }}>Reject Request</button>
                                </div>
                            </section>}
                        </>
                    )}

                    {activeSection === 'Borrowing Records' && (
                        <>
                            <PageHeading title="Borrowing Records / Equipment Release" subtitle="Release approved equipment and track active borrowing transactions." />
                            <Toolbar values={['All', 'Awaiting release', 'Borrowed', 'Returned']} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} dateRange={dateRange} setDateRange={setDateRange} />
                            <section className="staff-panel">
                                <RecordTable rows={filteredRecords} onSelect={(item) => {
                                    setSelectedRecord(item.id);
                                    if (item.status !== 'Awaiting release') setDialog({ type: 'details', item });
                                }} />
                                <PanelFoot>Sample transaction records · Filter by status above</PanelFoot>
                            </section>
                            {record && record.status === 'Awaiting release' && filteredRecords.some((item) => item.id === record.id) && <section className="staff-panel staff-details">
                                <PanelHeading title={`${record.status === 'Awaiting release' ? 'Ready for release' : 'Borrowing record'} · ${record.id}`} status={record.status} />
                                <div className="staff-record-summary">
                                    <strong>{record.student} · Student ID {record.studentId}</strong>
                                    <span>{record.equipment} · Quantity {record.quantity} · Accessories included</span>
                                    <span>Borrowing: {record.borrow} · Return due: {record.due}, 5:00 PM</span>
                                </div>
                                <p className="staff-detail-hint">Check student identity, quantity, accessories, and condition before handover.</p>
                                <div className="staff-actions"><button type="button" className="staff-button" disabled={record.status !== 'Awaiting release'} onClick={() => setDialog({ type: 'release', item: record })}>Confirm Equipment Release</button></div>
                            </section>}
                        </>
                    )}

                    {activeSection === 'Return Management' && (
                        <>
                            <PageHeading title="Return Management" subtitle="Receive equipment, inspect its condition, and confirm completed returns." />
                            <Toolbar values={['All', 'Inspection', 'Overdue', 'Returned']} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} dateRange={dateRange} setDateRange={setDateRange} />
                            <section className="staff-panel">
                                <ReturnTable rows={filteredRecords} onSelect={(item) => setSelectedRecord(item.id)} />
                                <PanelFoot>Sample transaction records · Filter by status above</PanelFoot>
                            </section>
                            {record && ['Overdue', 'Borrowed', 'Returned'].includes(record.status) && filteredRecords.some((item) => item.id === record.id) && <section className="staff-panel staff-details">
                                <PanelHeading title={`Inspect return · ${record.id}`} status={record.status === 'Overdue' ? 'Overdue · 1 day' : record.status} />
                                <div className="staff-record-summary">
                                    <strong>{record.student} · {record.studentId} · {record.equipment} · Expected quantity: {record.quantity}</strong>
                                    <span>{record.status === 'Overdue' ? 'Received 15 Sep 2026, 10:30 AM · Condition at release: Good' : record.status === 'Returned' ? `Return confirmed · Condition: ${record.condition || 'Not recorded'}` : `Return due ${record.due} · Condition at release: Good`}</span>
                                </div>
                                <fieldset className="staff-condition">
                                    <legend>Equipment condition <span>*</span></legend>
                                    {['Good', 'Damaged', 'Incomplete'].map((option) => (
                                        <button type="button" key={option} className={condition === option ? 'selected' : ''} onClick={() => setCondition(option)}>{option}</button>
                                    ))}
                                </fieldset>
                                <label className="staff-notes-label" htmlFor="staff-return-notes">Inspection notes / remarks</label>
                                <textarea id="staff-return-notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
                                <p className="staff-verified"><Icon name="check" /> {record.status === 'Returned' ? 'Return has been confirmed.' : 'Verify physical receipt, quantity, and accessories before confirming.'}</p>
                                <div className="staff-actions">
                                    <button type="button" className="staff-button" disabled={record.status === 'Returned'} onClick={() => setDialog({ type: 'return', item: record })}>Confirm Return</button>
                                    <span className="staff-selected-condition">Selected condition: <strong>{condition}</strong></span>
                                </div>
                            </section>}
                        </>
                    )}

                    {activeSection === 'Notifications' && (
                        <>
                            <PageHeading title="Staff Notifications" subtitle="Borrowing, release, and return updates for SSG Staff." />
                            <Toolbar values={['All', 'Unread', 'Read']} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} dateRange={dateRange} setDateRange={setDateRange} />
                            <div className="staff-notification-list">
                                <button className="staff-mark-all" type="button" onClick={() => setNotifications((current) => current.map((item) => ({ ...item, unread: false })))}>Mark all as read</button>
                                {notifications
                                    .filter((item) => filter === 'All' || (filter === 'Unread' ? item.unread : !item.unread))
                                    .filter((item) => isDateInRange(item.createdAt, dateRange.start, dateRange.end))
                                    .filter((item) => `${item.title} ${item.description} ${item.reference}`.toLowerCase().includes(query.toLowerCase()))
                                    .map((item) => (
                                        <article className={`staff-notification ${item.unread ? 'unread' : ''}`} key={item.id}>
                                            <div>
                                                <div className="staff-notification-title"><h2>{item.title}</h2><Status value={item.unread ? 'Unread' : 'Read'} /></div>
                                                <p>{item.description}</p><small>{item.reference}</small>
                                                {item.unread && <button className="staff-text-action" type="button" onClick={() => markRead(item.id)}>Mark as read</button>}
                                            </div>
                                            <button className="staff-button" type="button" onClick={() => { markRead(item.id); goTo(item.target); }}>{item.action}</button>
                                        </article>
                                    ))}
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
                condition={condition}
                notes={notes}
            />
        </div>
    );
};

const StaffDialog = ({ dialog, onClose, onConfirm, rejectionReason, setRejectionReason, condition, notes }) => {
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
        meta = `${item.id} · ${item.student} · ${item.studentId}\n${item.equipment} #01 · Quantity ${item.quantity} · ${item.period}`;
        confirmLabel = 'Confirm Approval';
        content = <p className="staff-modal-copy">This request will move to the equipment release queue.</p>;
    } else if (dialog.type === 'reject') {
        title = 'Reject borrowing request?';
        meta = `${item.id} · ${item.student} · ${item.equipment} #01`;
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
        meta = `${item.id} · ${item.student} · Student ID ${item.studentId}\n${item.equipment} #01 · Quantity ${item.quantity} · Return due ${item.due}`;
        confirmLabel = `Release ${item.equipment}`;
        content = <p className="staff-modal-copy">By confirming, you verify student identity and hand over the {item.equipment.toLowerCase()} and its accessories in good condition.</p>;
    } else if (dialog.type === 'return') {
        title = 'Confirm inspected return?';
        meta = `${item.id} · ${item.student} · ${item.equipment} #01 · Quantity ${item.quantity}`;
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
                    <span>{item.equipment} #01 · Quantity {item.quantity}</span>
                    <span>{item.borrow}–{item.due}</span>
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
                <div className="staff-modal-content">{content}</div>
                {isSuccess || isDetails ? (
                    <div className="staff-modal-actions single">
                        <button type="button" className="staff-button" onClick={onClose}>{isSuccess ? 'Done' : 'Close'}</button>
                    </div>
                ) : (
                    <div className="staff-modal-actions">
                        <button type="button" className="staff-modal-cancel" onClick={onClose}>Cancel</button>
                        <button
                            type="button"
                            className="staff-button"
                            disabled={dialog.type === 'reject' && !rejectionReason}
                            onClick={onConfirm}
                        >
                            {confirmLabel}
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

const Toolbar = ({ values, filter, setFilter, query, setQuery, dateRange, setDateRange }) => (
    <div className="staff-toolbar">
        <div className="staff-tabs" role="group" aria-label="Filter list">
            {values.map((value) => <button key={value} type="button" className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value}</button>)}
        </div>
        <label className="staff-search"><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search requests..." /></label>
        <DateRangePicker startDate={dateRange.start} endDate={dateRange.end} onApply={setDateRange} />
    </div>
);

const DateRangePicker = ({ startDate, endDate, onApply }) => {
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
        const defaultRange = { start: '2026-09-01', end: '2026-09-15' };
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
            <thead><tr><th>Record ID</th><th>Student / ID</th><th>Equipment / Qty</th><th>Borrowing date</th><th>Return date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{rows.map((item) => (
                <tr key={item.id}>
                    <td><strong>{item.id}</strong></td><td><strong>{item.student}</strong><small>{item.studentId}</small></td>
                    <td>{item.equipment} · {item.quantity}</td><td>{item.borrow}</td><td>{item.due}</td><td><Status value={item.status} /></td>
                    <td><button className="staff-row-button" type="button" onClick={() => onSelect(item)}>{item.status === 'Awaiting release' ? 'Review Release' : 'View Record'}</button></td>
                </tr>
            ))}{rows.length === 0 && <tr><td className="staff-empty-cell" colSpan="7">No records match this search.</td></tr>}</tbody>
        </table>
    </div>
);

const ReturnTable = ({ rows, onSelect }) => (
    <div className="staff-table-scroll">
        <table className="staff-table">
            <thead><tr><th>Record ID</th><th>Student / ID</th><th>Equipment / Qty</th><th>Released</th><th>Due / Received</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{rows.filter((item) => ['Overdue', 'Borrowed', 'Returned'].includes(item.status)).map((item) => (
                <tr key={item.id}>
                    <td><strong>{item.id}</strong></td><td><strong>{item.student}</strong><small>{item.studentId}</small></td>
                    <td>{item.equipment} · {item.quantity}</td><td>{item.borrow}</td><td>{item.due} / —</td>
                    <td><Status value={item.status === 'Overdue' ? 'Inspection' : item.status} /></td>
                    <td><button className="staff-row-button" type="button" onClick={() => onSelect(item)}>{item.status === 'Returned' ? 'View Details' : 'Inspect Return'}</button></td>
                </tr>
            ))}{rows.filter((item) => ['Overdue', 'Borrowed', 'Returned'].includes(item.status)).length === 0 && <tr><td className="staff-empty-cell" colSpan="7">No returns match this search.</td></tr>}</tbody>
        </table>
    </div>
);

export default Staff;
