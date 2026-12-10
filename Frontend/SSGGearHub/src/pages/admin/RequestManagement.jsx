import { useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { isPreviewMode } from '../../api';
import {
    formatRequestDate,
    getRequestEquipment,
    getRequestStudentName,
    statusClassName,
} from '../../requestHelpers';

const tabs = [
    { label: 'All', status: null },
    { label: 'Pending review', status: 'Pending' },
    { label: 'Approved', status: 'Approved' },
    { label: 'Rejected', status: 'Rejected' },
];
const todayDate = () => new Date().toISOString().slice(0, 10);

const RequestManagement = ({ requests, equipment, penalties, onSelectRequest }) => {
    const [activeTab, setActiveTab] = useState('All');
    const [search, setSearch] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [page, setPage] = useState(1);
    const pageSize = 5;
    const today = todayDate();

    const counts = useMemo(() => {
        const statusCount = (status) => requests.filter(
            (request) => String(request.status || '').toLowerCase() === status.toLowerCase(),
        ).length;
        const overdue = requests.filter((request) => (
            String(request.status || '').toLowerCase() === 'borrowed'
            && request.expectedReturnDate
            && String(request.expectedReturnDate).slice(0, 10) < today
        )).length;
        const unresolvedPenalties = penalties.filter(
            (penalty) => !['resolved', 'paid', 'cleared'].includes(String(penalty.status || '').toLowerCase()),
        ).length;

        return [
            { label: 'Pending review', value: statusCount('Pending'), icon: 'requests', color: '' },
            { label: 'Awaiting release', value: statusCount('Approved'), icon: 'release', color: 'teal' },
            { label: 'Currently borrowed', value: statusCount('Borrowed'), icon: 'equipment', color: 'blue' },
            { label: 'Return pending', value: statusCount('Return Requested'), icon: 'return', color: 'gold' },
            { label: 'Overdue', value: overdue, icon: 'alert', color: 'red' },
            { label: 'Unresolved penalties', value: unresolvedPenalties, icon: 'penalty', color: 'red' },
        ];
    }, [requests, penalties, today]);

    const tabCounts = useMemo(() => ({
        All: requests.length,
        'Pending review': counts[0].value,
        Approved: counts[1].value,
        Rejected: requests.filter(
            (request) => String(request.status || '').toLowerCase() === 'rejected',
        ).length,
    }), [requests, counts]);

    const filteredRequests = useMemo(() => {
        const activeStatus = tabs.find((tab) => tab.label === activeTab)?.status;
        const query = search.trim().toLowerCase();

        return [...requests]
            .filter((request) => !activeStatus || String(request.status || '').toLowerCase() === activeStatus.toLowerCase())
            .filter((request) => !dateFrom || String(request.submittedAt || '').slice(0, 10) >= dateFrom)
            .filter((request) => {
                if (!query) return true;
                const item = getRequestEquipment(request, equipment);
                return [
                    request.requestId,
                    getRequestStudentName(request),
                    item?.name,
                    request.status,
                ].some((value) => String(value || '').toLowerCase().includes(query));
            })
            .sort((left, right) => new Date(right.submittedAt || 0) - new Date(left.submittedAt || 0));
    }, [activeTab, dateFrom, equipment, requests, search]);

    const pageCount = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
    const visibleRequests = filteredRequests.slice((page - 1) * pageSize, page * pageSize);

    const selectTab = (tab) => {
        setActiveTab(tab);
        setPage(1);
    };

    const updateSearch = (value) => {
        setSearch(value);
        setPage(1);
    };

    const updateDate = (value) => {
        setDateFrom(value);
        setPage(1);
    };

    return (
        <div className="request-management-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Request Management</h1>
                    <p>Review and manage equipment borrowing requests.</p>
                </div>
                <span className="admin-date-note">
                    {isPreviewMode && 'Sample environment · '}
                    Snapshot as of {new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date())}
                </span>
            </div>

            {isPreviewMode && (
                <p className="admin-data-banner" role="status">
                    Request actions in Preview mode update sample data only; nothing is saved to the backend.
                </p>
            )}

            <section className="admin-metric-grid request-metric-grid" aria-label="Request summary">
                {counts.map((metric) => (
                    <article className="admin-metric-card request-metric-card" key={metric.label}>
                        <div className={`admin-metric-icon ${metric.color}`}>
                            <Icon name={metric.icon} size={20} />
                        </div>
                        <div>
                            <div className="admin-metric-label">{metric.label}</div>
                            <div className="admin-metric-value">{metric.value}</div>
                        </div>
                    </article>
                ))}
            </section>

            <section className="admin-panel request-list-panel" aria-label="Borrowing requests">
                <div className="request-toolbar">
                    <div className="request-tabs" role="tablist" aria-label="Filter requests by status">
                        {tabs.map((tab) => (
                            <button
                                aria-selected={activeTab === tab.label}
                                className={`request-tab${activeTab === tab.label ? ' is-active' : ''}`}
                                key={tab.label}
                                onClick={() => selectTab(tab.label)}
                                role="tab"
                                type="button"
                            >
                                {tab.label} <span>{tabCounts[tab.label]}</span>
                            </button>
                        ))}
                    </div>
                    <div className="request-filters">
                        <label className="request-search">
                            <Icon name="search" size={17} />
                            <span className="visually-hidden">Search requests</span>
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => updateSearch(event.target.value)}
                                placeholder="Search requests..."
                            />
                        </label>
                        <label className="request-date-filter">
                            <Icon name="filter" size={16} />
                            <span>From</span>
                            <input
                                aria-label="Filter requests submitted on or after"
                                type="date"
                                value={dateFrom}
                                onChange={(event) => updateDate(event.target.value)}
                            />
                        </label>
                    </div>
                </div>

                <div className="admin-table-wrap request-table-wrap">
                    <table className="admin-table request-table">
                        <thead>
                            <tr>
                                <th>Equipment</th>
                                <th>Student</th>
                                <th>Quantity</th>
                                <th>Request date</th>
                                <th>Borrowing date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleRequests.map((request) => {
                                const item = getRequestEquipment(request, equipment);
                                return (
                                    <tr key={request.requestId}>
                                        <td className="admin-request-equipment-cell">
                                            <strong>{item?.name || request.equipmentId || 'Equipment'}</strong>
                                            <small>{request.equipmentId || 'Equipment ID unavailable'}</small>
                                        </td>
                                        <td>{getRequestStudentName(request)}</td>
                                        <td>Qty {request.quantity}</td>
                                        <td>{formatRequestDate(request.submittedAt)}</td>
                                        <td>{formatRequestDate(request.intendedBorrowingDate)}</td>
                                        <td>
                                            <span className={`admin-status ${statusClassName(request.status)}`}>
                                                {request.status}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="request-view-button"
                                                onClick={() => onSelectRequest(request.requestId)}
                                                type="button"
                                            >
                                                View details
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {visibleRequests.length === 0 && (
                                <tr>
                                    <td colSpan="7">
                                        <div className="request-empty-row">
                                            <Icon name="search" size={20} />
                                            <strong>No matching requests</strong>
                                            <span>Try a different search or clear the submitted-date filter.</span>
                                            {(search || dateFrom) && (
                                                <button
                                                    className="request-clear-button"
                                                    onClick={() => {
                                                        updateSearch('');
                                                        updateDate('');
                                                    }}
                                                    type="button"
                                                >
                                                    Clear filters
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="request-pagination">
                    <span>
                        Showing {filteredRequests.length ? (page - 1) * pageSize + 1 : 0}
                        {'–'}{Math.min(page * pageSize, filteredRequests.length)} of {filteredRequests.length} requests
                    </span>
                    <div>
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((current) => Math.max(1, current - 1))}
                            type="button"
                        >
                            Previous
                        </button>
                        <span className="request-page-number">{page}</span>
                        <button
                            disabled={page >= pageCount}
                            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                            type="button"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </section>

            <section className="request-specimen-section" aria-labelledby="request-specimens-title">
                <div className="request-section-heading">
                    <h2 id="request-specimens-title">Request state examples</h2>
                    <p>Consistent feedback for success, validation, empty, loading, approval, and rejection states.</p>
                </div>
                <div className="request-specimen-grid">
                    <article className="request-specimen-card">
                        <div className="request-specimen-title"><span className="specimen-icon success"><Icon name="check" size={16} /></span><strong>Success</strong></div>
                        <p>Request approved and moved to equipment release.</p>
                        <span className="admin-status approved">Approved</span>
                    </article>
                    <article className="request-specimen-card">
                        <div className="request-specimen-title"><span className="specimen-icon error"><Icon name="alert" size={16} /></span><strong>Validation error</strong></div>
                        <p>Required information is missing. Review the highlighted fields.</p>
                        <span className="request-specimen-tag error-tag">Fix required fields</span>
                    </article>
                    <article className="request-specimen-card">
                        <div className="request-specimen-title"><span className="specimen-icon neutral"><Icon name="search" size={16} /></span><strong>Empty results</strong></div>
                        <p>No requests match the current filters.</p>
                        <span className="request-specimen-tag">No results</span>
                    </article>
                    <article className="request-specimen-card">
                        <div className="request-specimen-title"><span className="specimen-icon neutral"><Icon name="clock" size={16} /></span><strong>Loading</strong></div>
                        <p>Fetching the request queue. Please wait.</p>
                        <span className="request-specimen-tag">Loading requests…</span>
                    </article>
                    <article className="request-specimen-card">
                        <div className="request-specimen-title"><span className="specimen-icon success"><Icon name="check" size={16} /></span><strong>Approval confirmation</strong></div>
                        <p>Confirm the request before reserving available stock.</p>
                        <button className="request-mini-action" disabled type="button">Approve request</button>
                    </article>
                    <article className="request-specimen-card">
                        <div className="request-specimen-title"><span className="specimen-icon error"><Icon name="alert" size={16} /></span><strong>Rejection confirmation</strong></div>
                        <p>A clear rejection reason is required before the request can be declined.</p>
                        <button className="request-mini-action" disabled type="button">Reject request</button>
                    </article>
                </div>
            </section>
        </div>
    );
};

export default RequestManagement;
