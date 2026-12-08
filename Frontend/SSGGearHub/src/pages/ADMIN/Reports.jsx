import { useState } from 'react';
import Icon from '../../components/Icon';
import { formatRequestDate, getRequestStudentName } from '../../requestHelpers';

const today = new Date();
const toDateInput = (date) => {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
};

const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
const normalized = (value) => String(value || '').toLowerCase();
const isOpenPenalty = (penalty) => !['paid', 'resolved', 'waived', 'cleared'].includes(normalized(penalty.status));

const Reports = ({ equipment, penalties, requests }) => {
    const [dateFrom, setDateFrom] = useState(toDateInput(startOfMonth));
    const [dateTo, setDateTo] = useState(toDateInput(today));
    const [categoryFilter, setCategoryFilter] = useState('All categories');

    const categories = [...new Set(equipment.map((item) => item.category).filter(Boolean))].sort();
    const equipmentById = new Map(equipment.map((item) => [item.equipmentId, item]));
    const matchesDateRange = (value) => {
        const date = value ? String(value).slice(0, 10) : '';
        return (!dateFrom || (date && date >= dateFrom))
            && (!dateTo || (date && date <= dateTo));
    };

    const filteredRequests = requests.filter((request) => {
        const item = equipmentById.get(request.equipmentId);
        const date = request.releasedAt || request.submittedAt || request.intendedBorrowingDate;
        const matchesCategory = categoryFilter === 'All categories' || item?.category === categoryFilter;
        return matchesCategory && matchesDateRange(date);
    });

    const filteredEquipment = categoryFilter === 'All categories'
        ? equipment
        : equipment.filter((item) => item.category === categoryFilter);
    const filteredRequestIds = new Set(filteredRequests.map((request) => request.requestId));
    const filteredPenalties = penalties.filter((penalty) => filteredRequestIds.has(penalty.requestId));
    const totalInventory = filteredEquipment.reduce((sum, item) => sum + Number(item.totalStock || 0), 0);
    const availableUnits = filteredEquipment.reduce((sum, item) => sum + Number(item.availableStock || 0), 0);
    const repairUnits = filteredEquipment.reduce((sum, item) => sum + Number(item.repairStock || 0), 0);
    const reservedUnits = filteredRequests
        .filter((request) => normalized(request.status) === 'approved')
        .reduce((sum, request) => sum + Number(request.quantity || 0), 0);
    const borrowedRequests = filteredRequests.filter((request) => (
        ['borrowed', 'return requested'].includes(normalized(request.status))
    ));
    const borrowedUnits = borrowedRequests.reduce((sum, request) => sum + Number(request.quantity || 0), 0);
    const releasedRequests = filteredRequests.filter((request) => (
        request.releasedAt || ['borrowed', 'return requested', 'returned'].includes(normalized(request.status))
    ));
    const overdueRequests = filteredRequests.filter((request) => (
        ['borrowed', 'return requested'].includes(normalized(request.status))
        && request.expectedReturnDate
        && String(request.expectedReturnDate).slice(0, 10) < toDateInput(today)
    ));
    const openPenalties = filteredPenalties.filter(isOpenPenalty);
    const completedReturns = filteredRequests.filter((request) => normalized(request.status) === 'returned');
    const pendingReturns = filteredRequests.filter((request) => normalized(request.status) === 'return requested');
    const availability = totalInventory ? (availableUnits / totalInventory) * 100 : 0;
    const utilization = totalInventory ? (borrowedUnits / totalInventory) * 100 : 0;

    const borrowingMix = filteredEquipment.map((item) => ({
        name: item.name,
        count: borrowedRequests
            .filter((request) => request.equipmentId === item.equipmentId)
            .reduce((sum, request) => sum + Number(request.quantity || 0), 0),
    })).sort((left, right) => left.name.localeCompare(right.name));

    const formatPeriod = () => {
        if (!dateFrom && !dateTo) return 'All dates';
        const formatter = new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'short', year: 'numeric' });
        if (!dateFrom) return `Through ${formatter.format(new Date(`${dateTo}T00:00:00`))}`;
        if (!dateTo) return `From ${formatter.format(new Date(`${dateFrom}T00:00:00`))}`;
        return `${formatter.format(new Date(`${dateFrom}T00:00:00`))} – ${formatter.format(new Date(`${dateTo}T00:00:00`))}`;
    };

    const handleExport = () => {
        const rows = [
            ['GearHub sample report', getPeriodLabel(), `Category: ${categoryFilter}`],
            [],
            ['Borrowing Summary'],
            ['Total released', releasedRequests.length],
            ['Completed', completedReturns.length],
            ['Currently borrowed', borrowedRequests.length],
            ['Pending return', pendingReturns.length],
            ['Overdue', overdueRequests.length],
            ['Unresolved penalties', openPenalties.length],
            [],
            ['Inventory Summary'],
            ['Total inventory', totalInventory],
            ['Available', availableUnits],
            ['Reserved', reservedUnits],
            ['Borrowed units', borrowedUnits],
            ['Repair', repairUnits],
            [],
            ['Overdue Records'],
            ['Record', 'Released', 'Due', 'Item', 'Status', 'Borrower'],
            ...overdueRequests.map((request) => [
                request.requestId,
                request.releasedAt ? formatRequestDate(request.releasedAt, true) : 'Not recorded',
                formatRequestDate(request.expectedReturnDate, true),
                equipmentById.get(request.equipmentId)?.name || request.equipmentId,
                'Overdue',
                getRequestStudentName(request),
            ]),
            [],
            ['Return Condition'],
            ['Record', 'Item', 'Condition', 'Borrower'],
            ...[...completedReturns, ...pendingReturns].map((request) => [
                request.requestId,
                equipmentById.get(request.equipmentId)?.name || request.equipmentId,
                normalized(request.status) === 'returned' ? (request.returnCondition || 'Good') : 'Pending inspection',
                getRequestStudentName(request),
            ]),
            [],
            ['Penalty Summary'],
            ['Record', 'Item', 'Status', 'Borrower', 'Amount'],
            ...openPenalties.map((penalty) => {
                const request = filteredRequests.find((entry) => entry.requestId === penalty.requestId);
                return [
                    penalty.requestId,
                    equipmentById.get(request?.equipmentId)?.name || request?.equipmentId || 'Equipment',
                    penalty.status || 'Pending assessment',
                    getRequestStudentName(request || {}),
                    penalty.amount || 'Not assessed',
                ];
            }),
        ];
        const csv = rows.map((row) => row.map((cell) => {
            const value = String(cell ?? '');
            return `"${value.replace(/"/g, '""')}"`;
        }).join(',')).join('\r\n');
        const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `gearhub-report-${dateFrom || 'all'}-${dateTo || 'dates'}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    function getPeriodLabel() {
        return formatPeriod();
    }

    const metrics = [
        { label: 'Total released', value: releasedRequests.length, detail: releasedRequests.slice(0, 3).map((request) => request.requestId).join(', ') || 'No released records', icon: 'release', color: 'blue' },
        { label: 'Currently borrowed', value: borrowedRequests.length, detail: `${pendingReturns.length} pending return · ${overdueRequests.length} overdue`, icon: 'records', color: 'blue' },
        { label: 'Overdue', value: overdueRequests.length, detail: overdueRequests[0] ? `${overdueRequests[0].requestId} · ${getRequestStudentName(overdueRequests[0])}` : 'No overdue records', icon: 'alert', color: 'red' },
        { label: 'Unresolved penalties', value: openPenalties.length, detail: openPenalties[0] ? 'Pending assessment · Amount not set' : 'No unresolved penalties', icon: 'penalty', color: 'red' },
        { label: 'Availability', value: `${availability.toFixed(1)}%`, detail: `${availableUnits} available / ${totalInventory} total`, icon: 'check', color: 'teal' },
        { label: 'Borrowed utilization', value: `${utilization.toFixed(1)}%`, detail: `${borrowedUnits} borrowed / ${totalInventory} total`, icon: 'equipment', color: 'blue' },
    ];

    return (
        <div className="reports-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Reports</h1>
                    <p>Sample environment · Snapshot as of {new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date())}</p>
                </div>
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
                        {categories.map((category) => <option key={category}>{category}</option>)}
                    </select>
                </label>
                <button className="reports-export-button" onClick={handleExport} type="button">
                    <Icon name="reports" size={15} /> Export sample report
                </button>
            </div>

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
                    <div className="admin-panel-header">
                        <h2>Borrowing Summary</h2><span>Snapshot as of {new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date())}</span>
                    </div>
                    <div className="reports-key-values">
                        <div><span>Total released</span><strong>{releasedRequests.length}</strong></div>
                        <div><span>Completed</span><strong>{completedReturns.length}</strong></div>
                        <div><span>Currently borrowed</span><strong>{borrowedRequests.length}</strong></div>
                        <div><span>Pending return</span><strong>{pendingReturns.length}</strong></div>
                        <div><span>Overdue</span><strong>{overdueRequests.length}</strong></div>
                    </div>
                    <div className="reports-mix">
                        <h3>Borrowing mix</h3>
                        {borrowingMix.map((entry) => (
                            <div key={entry.name}><span>{entry.name}</span><strong>{entry.count}</strong></div>
                        ))}
                        {borrowingMix.length === 0 && <p>No equipment in this category.</p>}
                    </div>
                </section>

                <section className="admin-panel reports-inventory-panel">
                    <div className="admin-panel-header">
                        <h2>Inventory Summary</h2><span>Snapshot as of {new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date())}</span>
                    </div>
                    <div className="reports-key-values">
                        <div><span>Total inventory</span><strong>{totalInventory}</strong></div>
                        <div><span>Available</span><strong>{availableUnits}</strong></div>
                        <div><span>Reserved</span><strong>{reservedUnits}</strong></div>
                        <div><span>Borrowed</span><strong>{borrowedUnits}</strong></div>
                        <div><span>Repair</span><strong>{repairUnits}</strong></div>
                    </div>
                    <div className="reports-availability">
                        <h3>Availability snapshot</h3>
                        <div><span>Available</span><strong>{availableUnits} / {totalInventory}</strong></div>
                        <div><span>Borrowed utilization</span><strong>{borrowedUnits} / {totalInventory}</strong></div>
                        <div><span>Reserved</span><strong>{reservedUnits} / {totalInventory}</strong></div>
                        <div><span>Repair</span><strong>{repairUnits} / {totalInventory}</strong></div>
                    </div>
                </section>
            </div>

            <section className="admin-panel reports-table-panel">
                <div className="admin-panel-header"><h2>Overdue Records</h2><span className="admin-status rejected">{overdueRequests.length}</span></div>
                <div className="reports-table-wrap">
                    <table className="reports-table">
                        <thead><tr><th>Record</th><th>Released</th><th>Due</th><th>Item</th><th>Status</th><th>Borrower</th></tr></thead>
                        <tbody>
                            {overdueRequests.map((request) => (
                                <tr key={request.requestId}>
                                    <td>{request.requestId}</td>
                                    <td>{formatRequestDate(request.releasedAt, true)}</td>
                                    <td>{formatRequestDate(request.expectedReturnDate, true)}</td>
                                    <td>{equipmentById.get(request.equipmentId)?.name || request.equipmentId}</td>
                                    <td><span className="admin-status rejected">Overdue</span></td>
                                    <td>{getRequestStudentName(request)}</td>
                                </tr>
                            ))}
                            {overdueRequests.length === 0 && <tr><td colSpan="6"><div className="request-empty-row"><strong>No overdue records</strong><span>Nothing is overdue for this date range.</span></div></td></tr>}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="admin-panel reports-table-panel">
                <div className="admin-panel-header"><h2>Return Condition</h2><span className="admin-status returned">{completedReturns.length} completed</span></div>
                <div className="reports-table-wrap">
                    <table className="reports-table">
                        <thead><tr><th>Record</th><th>Item</th><th>Condition</th><th>Borrower</th></tr></thead>
                        <tbody>
                            {[...completedReturns, ...pendingReturns].map((request) => (
                                <tr key={request.requestId}>
                                    <td>{request.requestId}</td>
                                    <td>{equipmentById.get(request.equipmentId)?.name || request.equipmentId}</td>
                                    <td><span className={`reports-condition ${normalized(request.status) === 'returned' ? 'good' : ''}`}>{normalized(request.status) === 'returned' ? (request.returnCondition || 'Good') : 'Pending inspection'}</span></td>
                                    <td>{getRequestStudentName(request)}</td>
                                </tr>
                            ))}
                            {!completedReturns.length && !pendingReturns.length && <tr><td colSpan="4"><div className="request-empty-row"><strong>No return records</strong><span>Returns appear here when an item is requested or completed.</span></div></td></tr>}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="admin-panel reports-table-panel">
                <div className="admin-panel-header"><h2>Penalty Summary</h2><span className="admin-status pending">{openPenalties.length} pending</span></div>
                <div className="reports-table-wrap">
                    <table className="reports-table">
                        <thead><tr><th>Record</th><th>Item</th><th>Status</th><th>Borrower</th></tr></thead>
                        <tbody>
                            {openPenalties.map((penalty) => {
                                const request = filteredRequests.find((entry) => entry.requestId === penalty.requestId);
                                return (
                                    <tr key={penalty.penaltyId}>
                                        <td>{penalty.requestId}</td>
                                        <td>{equipmentById.get(request?.equipmentId)?.name || request?.equipmentId || 'Equipment'}</td>
                                        <td><span className="reports-condition pending">{penalty.status === 'Unpaid' ? 'Assessed' : 'Pending assessment'}</span></td>
                                        <td>{getRequestStudentName(request || {})}</td>
                                    </tr>
                                );
                            })}
                            {openPenalties.length === 0 && <tr><td colSpan="4"><div className="request-empty-row"><strong>No pending penalties</strong><span>No unresolved penalties in this date range.</span></div></td></tr>}
                        </tbody>
                    </table>
                </div>
            </section>

            <p className="reports-period-note">Report period: {getPeriodLabel()} · {categoryFilter}</p>
        </div>
    );
};

export default Reports;
