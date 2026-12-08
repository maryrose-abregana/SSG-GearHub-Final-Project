import { useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { isPreviewMode } from '../../api';

const initialStaff = [
    { id: 'ADM-001', name: 'SSG Administrator', email: 'admin@gearhub.local', role: 'Super Administrator', status: 'Active', lastLogin: 'Today, 8:30 AM', permissions: ['All permissions'] },
    { id: 'STAFF-002', name: 'Maria Santos', email: 'maria.santos@gearhub.local', role: 'Operations Staff', status: 'Active', lastLogin: 'Today, 7:52 AM', permissions: ['Requests', 'Releases', 'Returns', 'Penalties'] },
    { id: 'STAFF-003', name: 'Juan Dela Cruz', email: 'juan.delacruz@gearhub.local', role: 'Inventory Staff', status: 'Active', lastLogin: 'Yesterday, 4:15 PM', permissions: ['Equipment', 'Returns', 'Reports'] },
    { id: 'STAFF-004', name: 'Ana Reyes', email: 'ana.reyes@gearhub.local', role: 'Reporting Staff', status: 'Inactive', lastLogin: 'Nov 28, 2026', permissions: ['Reports', 'Feedback'] },
];

const roleOptions = [
    { name: 'Super Administrator', permissions: ['All permissions'] },
    { name: 'Operations Staff', permissions: ['Requests', 'Releases', 'Returns', 'Penalties'] },
    { name: 'Inventory Staff', permissions: ['Equipment', 'Returns', 'Reports'] },
    { name: 'Reporting Staff', permissions: ['Reports', 'Feedback', 'Users'] },
];

const StaffManagement = () => {
    const [staff, setStaff] = useState(initialStaff);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('All roles');
    const [selectedId, setSelectedId] = useState(initialStaff[0].id);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', role: roleOptions[1].name });
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');

    const visibleStaff = useMemo(() => staff.filter((account) => {
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || account.name.toLowerCase().includes(query)
            || account.email.toLowerCase().includes(query)
            || account.id.toLowerCase().includes(query);
        return matchesSearch && (roleFilter === 'All roles' || account.role === roleFilter);
    }), [roleFilter, search, staff]);

    const selected = staff.find((account) => account.id === selectedId) || staff[0];

    const submitStaff = (event) => {
        event.preventDefault();
        setNotice('');
        setError('');
        if (!form.name.trim() || !form.email.trim()) {
            setError('Name and email are required.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            setError('Enter a valid email address.');
            return;
        }
        if (staff.some((account) => account.email.toLowerCase() === form.email.trim().toLowerCase())) {
            setError('A staff account already uses this email.');
            return;
        }
        const role = roleOptions.find((item) => item.name === form.role);
        const account = {
            id: `STAFF-${String(staff.length + 1).padStart(3, '0')}`,
            name: form.name.trim(),
            email: form.email.trim(),
            role: role.name,
            status: 'Active',
            lastLogin: 'Never',
            permissions: role.permissions,
        };
        setStaff((current) => [account, ...current]);
        setSelectedId(account.id);
        setForm({ name: '', email: '', role: roleOptions[1].name });
        setShowForm(false);
        setNotice(`${account.name} was added successfully.`);
    };

    const toggleStatus = () => {
        if (!selected || selected.role === 'Super Administrator') return;
        const nextStatus = selected.status === 'Active' ? 'Inactive' : 'Active';
        setStaff((current) => current.map((account) => (
            account.id === selected.id ? { ...account, status: nextStatus } : account
        )));
        setNotice(`${selected.name}'s account is now ${nextStatus.toLowerCase()}.`);
    };

    return (
        <div className="admin-control-page">
            <div className="admin-page-heading">
                <div>
                    <h1>Staff Accounts</h1>
                    <p>Manage administrator and staff access, roles, and account status</p>
                </div>
                <button className="admin-primary-button" onClick={() => setShowForm(true)} type="button">
                    <Icon name="users" size={16} /> Add Staff Account
                </button>
            </div>

            {isPreviewMode && (
                <p className="admin-data-banner" role="status">
                    Preview mode: staff accounts and role changes are session-only until staff-management API endpoints are available.
                </p>
            )}

            <div className="admin-control-toolbar">
                <label className="request-search">
                    <Icon name="search" size={16} />
                    <span className="visually-hidden">Search staff</span>
                    <input onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or staff ID..." type="search" value={search} />
                </label>
                <label>
                    <span className="visually-hidden">Filter role</span>
                    <select onChange={(event) => setRoleFilter(event.target.value)} value={roleFilter}>
                        <option>All roles</option>
                        {roleOptions.map((role) => <option key={role.name}>{role.name}</option>)}
                    </select>
                </label>
            </div>

            <div className="staff-management-grid">
                <section className="admin-panel staff-table-panel">
                    <div className="admin-panel-header">
                        <h2>Staff Accounts</h2>
                        <span>{visibleStaff.length} accounts</span>
                    </div>
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead><tr><th>Staff</th><th>Role</th><th>Status</th><th>Last Login</th><th>Action</th></tr></thead>
                            <tbody>
                                {visibleStaff.map((account) => (
                                    <tr className={selectedId === account.id ? 'is-selected' : ''} key={account.id}>
                                        <td><strong>{account.name}</strong><small>{account.email}</small></td>
                                        <td>{account.role}</td>
                                        <td><span className={`admin-status ${account.status.toLowerCase()}`}>{account.status}</span></td>
                                        <td>{account.lastLogin}</td>
                                        <td><button className="admin-panel-link" onClick={() => setSelectedId(account.id)} type="button">View</button></td>
                                    </tr>
                                ))}
                                {visibleStaff.length === 0 && (
                                    <tr><td colSpan="5"><div className="admin-empty-state">No staff accounts match your filters.</div></td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {selected && (
                    <aside className="admin-panel staff-detail-panel">
                        <div className="staff-avatar">{selected.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div>
                        <h2>{selected.name}</h2>
                        <p>{selected.email}</p>
                        <span className="staff-detail-id">{selected.id}</span>
                        <div className="staff-detail-grid">
                            <div><span>Role</span><strong>{selected.role}</strong></div>
                            <div><span>Status</span><strong>{selected.status}</strong></div>
                            <div><span>Last login</span><strong>{selected.lastLogin}</strong></div>
                        </div>
                        <h3>Permissions</h3>
                        <div className="staff-permission-list">
                            {selected.permissions.map((permission) => (
                                <span key={permission}><Icon name="check" size={14} /> {permission}</span>
                            ))}
                        </div>
                        <button
                            className={selected.status === 'Active' ? 'admin-danger-button' : 'admin-primary-button'}
                            disabled={selected.role === 'Super Administrator'}
                            onClick={toggleStatus}
                            type="button"
                        >
                            {selected.status === 'Active' ? 'Deactivate Account' : 'Reactivate Account'}
                        </button>
                        {selected.role === 'Super Administrator' && (
                            <small className="staff-protection-note">The primary super administrator cannot be deactivated.</small>
                        )}
                    </aside>
                )}
            </div>

            {(notice || error) && (
                <div className={`admin-control-feedback${error ? ' is-error' : ''}`} role={error ? 'alert' : 'status'}>
                    <Icon name={error ? 'alert' : 'check'} size={17} />
                    <span>{error || notice}</span>
                </div>
            )}

            {showForm && (
                <div className="admin-modal-layer" role="presentation">
                    <button className="admin-modal-scrim" aria-label="Close add staff form" onClick={() => setShowForm(false)} type="button" />
                    <section className="admin-modal-card" role="dialog" aria-modal="true" aria-labelledby="add-staff-title">
                        <h2 id="add-staff-title">Add Staff Account</h2>
                        <p>Create an account with a role-based permission set.</p>
                        <form className="admin-control-form" onSubmit={submitStaff}>
                            <label><span>Full name</span><input onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} value={form.name} /></label>
                            <label><span>Email address</span><input onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} type="email" value={form.email} /></label>
                            <label>
                                <span>Role</span>
                                <select onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))} value={form.role}>
                                    {roleOptions.slice(1).map((role) => <option key={role.name}>{role.name}</option>)}
                                </select>
                            </label>
                            <div className="admin-modal-actions">
                                <button className="request-cancel-button" onClick={() => setShowForm(false)} type="button">Cancel</button>
                                <button className="admin-primary-button" type="submit">Create Account</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </div>
    );
};

export default StaffManagement;
