import { useMemo, useState } from 'react';
import Icon from '../../components/Icon';

const auditEntries = [
    { id: 'AUD-1048', timestamp: 'Dec 6, 2026 · 8:42 AM', actor: 'SSG Administrator', action: 'Approved borrowing request', target: 'REQ-2026-018', category: 'Requests', severity: 'Normal' },
    { id: 'AUD-1047', timestamp: 'Dec 6, 2026 · 8:31 AM', actor: 'Maria Santos', action: 'Released equipment', target: 'REQ-2026-017 · Laptop', category: 'Releases', severity: 'Normal' },
    { id: 'AUD-1046', timestamp: 'Dec 5, 2026 · 5:12 PM', actor: 'Juan Dela Cruz', action: 'Updated equipment inventory', target: 'EQ-004 · Extension Cord', category: 'Equipment', severity: 'Normal' },
    { id: 'AUD-1045', timestamp: 'Dec 5, 2026 · 3:48 PM', actor: 'SSG Administrator', action: 'Confirmed inspected return', target: 'REQ-2026-013', category: 'Returns', severity: 'Normal' },
    { id: 'AUD-1044', timestamp: 'Dec 5, 2026 · 1:05 PM', actor: 'Maria Santos', action: 'Deactivated student account', target: '2026-021', category: 'Users', severity: 'Sensitive' },
    { id: 'AUD-1043', timestamp: 'Dec 4, 2026 · 9:20 AM', actor: 'System', action: 'Automatic overdue notification sent', target: 'REQ-2026-014', category: 'System', severity: 'Warning' },
];

const AuditLog = () => {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All activity');

    const entries = useMemo(() => auditEntries.filter((entry) => {
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || [entry.actor, entry.action, entry.target, entry.id]
            .some((value) => value.toLowerCase().includes(query));
        return matchesSearch && (category === 'All activity' || entry.category === category);
    }), [category, search]);

    const exportAudit = () => {
        const csv = [
            ['Audit ID', 'Timestamp', 'Actor', 'Action', 'Target', 'Category', 'Severity'],
            ...entries.map((entry) => [entry.id, entry.timestamp, entry.actor, entry.action, entry.target, entry.category, entry.severity]),
        ].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n');
        const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'gearhub-audit-log.csv';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <div className="admin-control-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Audit Log</h1>
                    <p>Trace administrative actions and sensitive system changes</p>
                </div>
                <button className="admin-primary-button" onClick={exportAudit} type="button">
                    <Icon name="reports" size={16} /> Export Audit Log
                </button>
            </div>

            <div className="audit-summary-grid">
                <article className="admin-metric-card"><div className="admin-metric-icon"><Icon name="records" size={20} /></div><div><div className="admin-metric-value">{auditEntries.length}</div><div className="admin-metric-label">Recent events</div></div></article>
                <article className="admin-metric-card"><div className="admin-metric-icon gold"><Icon name="alert" size={20} /></div><div><div className="admin-metric-value">{auditEntries.filter((entry) => entry.severity !== 'Normal').length}</div><div className="admin-metric-label">Sensitive / warnings</div></div></article>
                <article className="admin-metric-card"><div className="admin-metric-icon teal"><Icon name="users" size={20} /></div><div><div className="admin-metric-value">4</div><div className="admin-metric-label">Active administrators</div></div></article>
            </div>

            <div className="admin-control-toolbar">
                <label className="request-search">
                    <Icon name="search" size={16} />
                    <span className="visually-hidden">Search audit log</span>
                    <input onChange={(event) => setSearch(event.target.value)} placeholder="Search actor, action, target, or audit ID..." type="search" value={search} />
                </label>
                <label>
                    <span className="visually-hidden">Filter activity category</span>
                    <select onChange={(event) => setCategory(event.target.value)} value={category}>
                        {['All activity', 'Requests', 'Releases', 'Returns', 'Equipment', 'Users', 'System'].map((item) => <option key={item}>{item}</option>)}
                    </select>
                </label>
            </div>

            <section className="admin-panel audit-table-panel">
                <div className="admin-panel-header"><h2>Activity History</h2><span>{entries.length} events</span></div>
                <div className="admin-table-wrap">
                    <table className="admin-table audit-table">
                        <thead><tr><th>Audit ID</th><th>Date &amp; Time</th><th>Actor</th><th>Action</th><th>Target</th><th>Category</th><th>Severity</th></tr></thead>
                        <tbody>
                            {entries.map((entry) => (
                                <tr key={entry.id}>
                                    <td><strong>{entry.id}</strong></td>
                                    <td>{entry.timestamp}</td>
                                    <td>{entry.actor}</td>
                                    <td>{entry.action}</td>
                                    <td>{entry.target}</td>
                                    <td><span className="audit-category">{entry.category}</span></td>
                                    <td><span className={`admin-status ${entry.severity === 'Normal' ? 'approved' : entry.severity === 'Warning' ? 'pending' : 'rejected'}`}>{entry.severity}</span></td>
                                </tr>
                            ))}
                            {entries.length === 0 && (
                                <tr><td colSpan="7"><div className="admin-empty-state">No audit events match your filters.</div></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default AuditLog;
