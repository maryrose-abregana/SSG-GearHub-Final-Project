import { useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { formatRequestDate, getRequestStudentName } from '../../requestHelpers';
import './Reports.css';

const toDateInput = (date) => {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
};

const normalized = (value) => String(value || '').trim().toLowerCase();
const activeOutStatuses = new Set(['borrowed', 'return requested']);

const eventDateKey = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    const datePart = value.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return '';
    if (value.length > 10 && Number.isNaN(Date.parse(value))) return '';
    const parsed = new Date(`${datePart}T00:00:00Z`);
    return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== datePart ? '' : datePart;
};

const matchesDateRange = (value, dateFrom, dateTo) => {
    const key = eventDateKey(value);
    return Boolean(key) && (!dateFrom || key >= dateFrom) && (!dateTo || key <= dateTo);
};

const categoryMatches = (request, equipmentById, categoryFilter) => (
    categoryFilter === 'All categories'
    || equipmentById.get(request.equipmentId)?.category === categoryFilter
);

const formatPeriod = (dateFrom, dateTo) => {
    if (!dateFrom && !dateTo) return 'All dates';
    const formatter = new Intl.DateTimeFormat('en-PH', {
        day: 'numeric', month: 'short', year: 'numeric',
        timeZone: 'UTC',
    });
    if (!dateFrom) return `Through ${formatter.format(new Date(`${dateTo}T00:00:00Z`))}`;
    if (!dateTo) return `From ${formatter.format(new Date(`${dateFrom}T00:00:00Z`))}`;
    return `${formatter.format(new Date(`${dateFrom}T00:00:00Z`))} – ${formatter.format(new Date(`${dateTo}T00:00:00Z`))}`;
};

const csvCell = (value) => {
    let text = String(value ?? '');
    if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
};

const Reports = ({ equipment, hasRequiredDatasets, isLiveData, penalties, requests }) => {
    const today = toDateInput(new Date());
    const firstOfMonth = `${today.slice(0, 7)}-01`;
    const [dateFrom, setDateFrom] = useState(firstOfMonth);
    const [dateTo, setDateTo] = useState(today);
    const [categoryFilter, setCategoryFilter] = useState('All categories');

    const report = useMemo(() => {
        if (!Array.isArray(requests) || !Array.isArray(equipment) || !Array.isArray(penalties)) return null;

        const categories = [...new Set(equipment.map((item) => item.category).filter(Boolean))].sort();
        const equipmentById = new Map(equipment.map((item) => [item.equipmentId, item]));
        const categoryEquipment = equipment.filter((item) => (
            categoryFilter === 'All categories' || item.category === categoryFilter
        ));
        const categoryRequests = requests.filter((request) => categoryMatches(request, equipmentById, categoryFilter));
        const requestsSubmitted = categoryRequests.filter((request) => (
            matchesDateRange(request.submittedAt, dateFrom, dateTo)
        ));
        const releasedRequests = categoryRequests.filter((request) => (
            eventDateKey(request.releasedAt)
            && matchesDateRange(request.releasedAt, dateFrom, dateTo)
        ));
        const currentlyBorrowed = categoryRequests.filter((request) => activeOutStatuses.has(normalized(request.status)));
        const overdueRequests = categoryRequests.filter((request) => (
            activeOutStatuses.has(normalized(request.status))
            && eventDateKey(request.expectedReturnDate)
            && eventDateKey(request.expectedReturnDate) < today
            && matchesDateRange(request.expectedReturnDate, dateFrom, dateTo)
        ));
        const completedReturns = categoryRequests.filter((request) => (
            normalized(request.status) === 'returned'
            && matchesDateRange(request.returnedAt, dateFrom, dateTo)
        ));
        const pendingReturns = categoryRequests.filter((request) => normalized(request.status) === 'return requested');
        const approvedRequests = categoryRequests.filter((request) => normalized(request.status) === 'approved');
        const penaltiesForCategory = penalties.filter((penalty) => {
            const request = requests.find((entry) => entry.requestId === penalty.requestId);
            return categoryMatches(request || {}, equipmentById, categoryFilter);
        });
        const assessedPenalties = penaltiesForCategory.filter((penalty) => (
            normalized(penalty.status) === 'unpaid'
            && matchesDateRange(penalty.assessedDate, dateFrom, dateTo)
        ));

        const totalInventory = categoryEquipment.reduce((sum, item) => sum + Number(item.totalStock || 0), 0);
        const availableUnits = categoryEquipment.reduce((sum, item) => sum + Number(item.availableStock || 0), 0);
        const reservedUnits = approvedRequests.reduce((sum, request) => sum + Number(request.quantity || 0), 0);
        const borrowedUnits = currentlyBorrowed.reduce((sum, request) => sum + Number(request.quantity || 0), 0);
        const borrowingMix = categoryEquipment.map((item) => ({
            equipmentId: item.equipmentId,
            name: item.name,
            units: currentlyBorrowed
                .filter((request) => request.equipmentId === item.equipmentId)
                .reduce((sum, request) => sum + Number(request.quantity || 0), 0),
        })).sort((left, right) => left.name.localeCompare(right.name));

        const pendingReturnsWithDate = pendingReturns.map((request) => ({
            request,
            eventDate: request.returnRequestedAt,
        }));
        const returnRows = [
            ...completedReturns.map((request) => ({ request, eventDate: request.returnedAt, type: 'Returned' })),
            ...pendingReturnsWithDate.map(({ request, eventDate }) => ({ request, eventDate, type: 'Return requested' })),
        ].sort((left, right) => eventDateKey(right.eventDate).localeCompare(eventDateKey(left.eventDate)));

        const missingDates = {
            submitted: categoryRequests.filter((request) => !eventDateKey(request.submittedAt)).length,
            released: categoryRequests.filter((request) => (
                (request.physicalHandoverRecorded || activeOutStatuses.has(normalized(request.status)) || normalized(request.status) === 'returned')
                && !eventDateKey(request.releasedAt)
            )).length,
            due: categoryRequests.filter((request) => (
                activeOutStatuses.has(normalized(request.status)) && !eventDateKey(request.expectedReturnDate)
            )).length,
            returned: categoryRequests.filter((request) => (
                normalized(request.status) === 'returned' && !eventDateKey(request.returnedAt)
            )).length,
            returnRequested: pendingReturns.filter((request) => !eventDateKey(request.returnRequestedAt)).length,
            penalties: penaltiesForCategory.filter((penalty) => (
                normalized(penalty.status) === 'unpaid' && !eventDateKey(penalty.assessedDate)
            )).length,
        };

        return {
            categories,
            equipmentById,
            categoryEquipment,
            categoryRequests,
            requestsSubmitted,
            releasedRequests,
            currentlyBorrowed,
            overdueRequests,
            completedReturns,
            pendingReturns,
            approvedRequests,
            assessedPenalties,
            totalInventory,
            availableUnits,
            reservedUnits,
            borrowedUnits,
            borrowingMix,
            returnRows,
            missingDates,
        };
    }, [categoryFilter, dateFrom, dateTo, equipment, penalties, requests, today]);

    const period = formatPeriod(dateFrom, dateTo);
    const hasMissingDates = report && Object.values(report.missingDates).some((count) => count > 0);

    const exportCsv = () => {
        if (!isLiveData || !report) return;
        const rows = [
            ['SSG GearHub live report', `Event date range: ${period}`, `Equipment category: ${categoryFilter}`],
            ['Current-state and inventory figures are snapshots as of export time.'],
            [],
            ['Borrowing Summary'],
            ['Metric', 'Value', 'Unit / definition'],
            ['Requests submitted', report.requestsSubmitted.length, 'Requests; submission timestamp in selected range'],
            ['Equipment released', report.releasedRequests.length, 'Requests with release timestamp in selected range'],
            ['Currently borrowed', report.currentlyBorrowed.length, 'Requests; current Borrowed or Return Requested status'],
            ['Currently borrowed units', report.borrowedUnits, 'Units; current Borrowed or Return Requested status'],
            ['Pending return', report.pendingReturns.length, 'Requests; current Return Requested status'],
            ['Overdue', report.overdueRequests.length, 'Requests; current out status and due date in selected range before today'],
            ['Completed returns', report.completedReturns.length, 'Requests; Returned status and confirmation timestamp in selected range'],
            ['Unresolved penalties', report.assessedPenalties.length, 'Unpaid penalties assessed in selected range'],
            [],
            ['Current Inventory Snapshot'],
            ['Metric', 'Units'],
            ['Total inventory', report.totalInventory],
            ['Available', report.availableUnits],
            ['Reserved', report.reservedUnits],
            ['Borrowed', report.borrowedUnits],
            [],
            ['Overdue Records'],
            ['Request ID', 'Due date', 'Equipment', 'Status', 'Borrower', 'Quantity'],
            ...report.overdueRequests.map((request) => [
                request.requestId,
                formatRequestDate(request.expectedReturnDate, true),
                report.equipmentById.get(request.equipmentId)?.name || request.equipmentId,
                request.status,
                getRequestStudentName(request),
                request.quantity,
            ]),
            [],
            ['Return Records'],
            ['Request ID', 'Event', 'Event date', 'Equipment', 'Condition', 'Borrower'],
            ...report.returnRows.map(({ request, eventDate, type }) => [
                request.requestId,
                type,
                eventDate ? formatRequestDate(eventDate, true) : 'Not recorded',
                report.equipmentById.get(request.equipmentId)?.name || request.equipmentId,
                type === 'Returned' ? request.returnCondition || 'Not recorded' : 'Pending inspection',
                getRequestStudentName(request),
            ]),
            [],
            ['Unresolved Penalties'],
            ['Penalty ID', 'Request ID', 'Assessed date', 'Status', 'Reason', 'Amount'],
            ...report.assessedPenalties.map((penalty) => [
                penalty.penaltyId,
                penalty.requestId,
                formatRequestDate(penalty.assessedDate, true),
                penalty.status,
                penalty.reason,
                penalty.amount,
            ]),
            [],
            ['Borrowing Mix — Current Outstanding Units'],
            ['Equipment ID', 'Equipment', 'Units currently borrowed'],
            ...report.borrowingMix.map((entry) => [entry.equipmentId, entry.name, entry.units]),
        ];

        const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
        const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `gearhub-report-${dateFrom || 'all'}-${dateTo || 'all'}-${categoryFilter === 'All categories' ? 'all-categories' : 'category'}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    if (!isLiveData) {
        return (
            <section className="admin-panel reports-unavailable" role="status">
                <h1>Reports unavailable in preview</h1>
                <p>Reports require successfully loaded live API data. Sample records are not displayed or exported here.</p>
            </section>
        );
    }

    if (!hasRequiredDatasets || !report) {
        return (
            <section className="admin-panel reports-unavailable" role="alert">
                <h1>Report data unavailable</h1>
                <p>The required request, equipment, and penalty datasets were not available. Retry loading the Admin Dashboard.</p>
            </section>
        );
    }

    const percentage = (numerator, denominator) => (
        denominator > 0 ? `${((numerator / denominator) * 100).toFixed(1)}%` : 'Unavailable'
    );
    const metrics = [
        { label: 'Requests submitted', value: report.requestsSubmitted.length, detail: 'Submission date in selected range', icon: 'requests', color: 'blue' },
        { label: 'Equipment released', value: report.releasedRequests.length, detail: 'Release timestamp in selected range', icon: 'release', color: 'blue' },
        { label: 'Currently borrowed requests', value: report.currentlyBorrowed.length, detail: `${report.borrowedUnits} units currently out`, icon: 'records', color: 'blue' },
        { label: 'Overdue requests', value: report.overdueRequests.length, detail: 'Due date in range and before today', icon: 'alert', color: 'red' },
        { label: 'Unresolved penalties', value: report.assessedPenalties.length, detail: 'Unpaid; assessed date in selected range', icon: 'penalty', color: 'red' },
        { label: 'Inventory availability', value: percentage(report.availableUnits, report.totalInventory), detail: `${report.availableUnits} available / ${report.totalInventory} units · current snapshot`, icon: 'check', color: 'teal' },
    ];

    return (
        <div className="reports-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Reports</h1>
                    <p>Live API data · Current-state and inventory figures are snapshots as of {new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date())}.</p>
                </div>
                <button className="reports-export-button" onClick={exportCsv} type="button">
                    <Icon name="reports" size={15} /> Export CSV
                </button>
            </div>

            <div className="reports-toolbar">
                <label className="reports-date-filter">
                    <Icon name="clock" size={15} />
                    <span className="visually-hidden">Start date</span>
                    <input aria-label="Start date" max={dateTo || undefined} onChange={(event) => setDateFrom(event.target.value)} type="date" value={dateFrom} />
                    <span aria-hidden="true">–</span>
                    <span className="visually-hidden">End date</span>
                    <input aria-label="End date" min={dateFrom || undefined} onChange={(event) => setDateTo(event.target.value)} type="date" value={dateTo} />
                </label>
                <label className="reports-category-filter">
                    <Icon name="filter" size={15} />
                    <span className="visually-hidden">Filter by equipment category</span>
                    <select onChange={(event) => setCategoryFilter(event.target.value)} value={categoryFilter}>
                        <option>All categories</option>
                        {report.categories.map((category) => <option key={category}>{category}</option>)}
                    </select>
                </label>
                <span className="reports-period-note">Event date range: {period} · {categoryFilter}</span>
            </div>

            {hasMissingDates && (
                <p className="reports-data-note" role="status">
                    Some event totals exclude records without their required event date: {report.missingDates.submitted} submissions, {report.missingDates.released} releases, {report.missingDates.due} due dates, {report.missingDates.returned} return confirmations, {report.missingDates.returnRequested} return requests, and {report.missingDates.penalties} penalty assessments.
                </p>
            )}

            <section className="reports-metrics" aria-label="Report metrics">
                {metrics.map((metric) => (
                    <article className="admin-metric-card reports-metric-card" key={metric.label}>
                        <div className={`admin-metric-icon ${metric.color}`}><Icon name={metric.icon} size={19} /></div>
                        <div>
                            <span className="reports-metric-label">{metric.label}</span>
                            <strong className="reports-metric-value">{metric.value}</strong>
                            <small>{metric.detail}</small>
                        </div>
                    </article>
                ))}
            </section>

            <div className="reports-summary-grid">
                <section className="admin-panel reports-summary-panel">
                    <div className="admin-panel-header"><h2>Borrowing Summary</h2><span>Event totals use their own date field</span></div>
                    <div className="reports-key-values">
                        <div><span>Requests submitted</span><strong>{report.requestsSubmitted.length}</strong></div>
                        <div><span>Equipment released</span><strong>{report.releasedRequests.length}</strong></div>
                        <div><span>Currently borrowed requests</span><strong>{report.currentlyBorrowed.length}</strong></div>
                        <div><span>Pending return requests</span><strong>{report.pendingReturns.length}</strong></div>
                        <div><span>Overdue requests</span><strong>{report.overdueRequests.length}</strong></div>
                        <div><span>Completed returns</span><strong>{report.completedReturns.length}</strong></div>
                        <div><span>Unresolved penalties assessed in range</span><strong>{report.assessedPenalties.length}</strong></div>
                    </div>
                    <div className="reports-mix">
                        <h3>Current borrowing mix</h3>
                        <p>Outstanding borrowed units by equipment; current snapshot.</p>
                        {report.borrowingMix.map((entry) => (
                            <div key={entry.equipmentId}><span>{entry.name}</span><strong>{entry.units} units</strong></div>
                        ))}
                        {report.borrowingMix.length === 0 && <p>No equipment records are available for this category.</p>}
                    </div>
                </section>

                <section className="admin-panel reports-inventory-panel">
                    <div className="admin-panel-header"><h2>Inventory Snapshot</h2><span>Current API values</span></div>
                    <div className="reports-key-values">
                        <div><span>Total inventory</span><strong>{report.totalInventory}</strong></div>
                        <div><span>Available</span><strong>{report.availableUnits}</strong></div>
                        <div><span>Reserved</span><strong>{report.reservedUnits}</strong></div>
                        <div><span>Borrowed</span><strong>{report.borrowedUnits}</strong></div>
                    </div>
                    <div className="reports-availability">
                        <h3>Availability snapshot</h3>
                        <div><span>Available</span><strong>{report.availableUnits} / {report.totalInventory} units</strong></div>
                        <div><span>Borrowed utilization</span><strong>{percentage(report.borrowedUnits, report.totalInventory)}</strong></div>
                        <div><span>Reserved units</span><strong>{report.reservedUnits}</strong></div>
                        <p>Repair stock is unavailable in the current equipment response.</p>
                    </div>
                </section>
            </div>

            <section className="admin-panel reports-table-panel">
                <div className="admin-panel-header"><h2>Overdue Records</h2><span className="admin-status overdue">{report.overdueRequests.length} requests</span></div>
                <div className="reports-table-wrap">
                    <table className="reports-table">
                        <thead><tr><th>Request</th><th>Due date</th><th>Item</th><th>Status</th><th>Borrower</th><th>Quantity</th></tr></thead>
                        <tbody>
                            {report.overdueRequests.map((request) => (
                                <tr key={request.requestId}>
                                    <td>{request.requestId}</td><td>{formatRequestDate(request.expectedReturnDate, true)}</td>
                                    <td>{report.equipmentById.get(request.equipmentId)?.name || request.equipmentId}</td>
                                    <td><span className="admin-status overdue">Overdue</span></td>
                                    <td>{getRequestStudentName(request)}</td><td>{request.quantity}</td>
                                </tr>
                            ))}
                            {report.overdueRequests.length === 0 && <tr><td colSpan="6"><div className="request-empty-row"><strong>No overdue records</strong><span>No currently overdue records match this due-date range.</span></div></td></tr>}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="admin-panel reports-table-panel">
                <div className="admin-panel-header"><h2>Return Records</h2><span>{report.completedReturns.length} confirmed · {report.pendingReturns.length} awaiting confirmation</span></div>
                <div className="reports-table-wrap">
                    <table className="reports-table">
                        <thead><tr><th>Request</th><th>Event</th><th>Event date</th><th>Item</th><th>Condition</th><th>Borrower</th></tr></thead>
                        <tbody>
                            {report.returnRows.map(({ request, eventDate, type }) => (
                                <tr key={`${request.requestId}-${type}`}>
                                    <td>{request.requestId}</td><td>{type}</td>
                                    <td>{eventDate ? formatRequestDate(eventDate, true) : 'Not recorded'}</td>
                                    <td>{report.equipmentById.get(request.equipmentId)?.name || request.equipmentId}</td>
                                    <td>{type === 'Returned' ? request.returnCondition || 'Not recorded' : 'Pending inspection'}</td>
                                    <td>{getRequestStudentName(request)}</td>
                                </tr>
                            ))}
                            {report.returnRows.length === 0 && <tr><td colSpan="6"><div className="request-empty-row"><strong>No return records</strong><span>No completed returns or pending return requests are available for this category.</span></div></td></tr>}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="admin-panel reports-table-panel">
                <div className="admin-panel-header"><h2>Unresolved Penalties</h2><span>{report.assessedPenalties.length} assessed in selected range</span></div>
                <div className="reports-table-wrap">
                    <table className="reports-table">
                        <thead><tr><th>Penalty</th><th>Request</th><th>Assessed date</th><th>Status</th><th>Reason</th><th>Amount</th></tr></thead>
                        <tbody>
                            {report.assessedPenalties.map((penalty) => (
                                <tr key={penalty.penaltyId}>
                                    <td>{penalty.penaltyId}</td><td>{penalty.requestId}</td>
                                    <td>{formatRequestDate(penalty.assessedDate, true)}</td>
                                    <td><span className="admin-status pending">{penalty.status}</span></td>
                                    <td>{penalty.reason}</td><td>{Number(penalty.amount).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' })}</td>
                                </tr>
                            ))}
                            {report.assessedPenalties.length === 0 && <tr><td colSpan="6"><div className="request-empty-row"><strong>No unresolved penalties</strong><span>No Unpaid penalties match this assessment-date range.</span></div></td></tr>}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default Reports;
