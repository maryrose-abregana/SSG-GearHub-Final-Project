import { useState } from 'react';
import Icon from '../../components/Icon';

const SystemHealth = () => {
    const [backupStatus, setBackupStatus] = useState('Last backup: Dec 6, 2026 · 6:00 AM');
    const [notice, setNotice] = useState('');
    const [maintenanceMode, setMaintenanceMode] = useState(false);

    const createBackup = () => {
        setBackupStatus('Backup completed: just now');
        setNotice('Database backup created successfully in preview mode.');
    };

    return (
        <div className="admin-control-page">
            <div className="admin-page-heading">
                <div>
                    <h1>System Health</h1>
                    <p>Monitor service status, maintenance mode, and database backups</p>
                </div>
                <button className="admin-primary-button" onClick={createBackup} type="button">
                    <Icon name="records" size={16} /> Create Backup
                </button>
            </div>

            <p className="admin-data-banner" role="status">
                Preview status: service monitors are sample indicators; connect production health and backup endpoints before operational use.
            </p>

            <section className="health-status-grid">
                {[
                    ['API Service', 'Operational', 'check', 'teal'],
                    ['Database', 'Connected', 'records', 'teal'],
                    ['Notification Queue', 'Monitoring', 'bell', 'gold'],
                    ['Storage', '84% available', 'equipment', 'teal'],
                ].map(([title, status, icon, color]) => (
                    <article className="admin-panel health-status-card" key={title}>
                        <div className={`admin-metric-icon ${color}`}><Icon name={icon} size={20} /></div>
                        <div><span>Service</span><strong>{title}</strong><small>{status}</small></div>
                    </article>
                ))}
            </section>

            <div className="health-management-grid">
                <section className="admin-panel health-panel">
                    <div className="admin-panel-header"><h2>Database Backup</h2><span>Protected</span></div>
                    <div className="health-panel-body">
                        <div className="health-backup-status"><Icon name="check" size={19} /><div><strong>Backup status</strong><span>{backupStatus}</span></div></div>
                        <dl>
                            <div><dt>Schedule</dt><dd>Daily at 6:00 AM</dd></div>
                            <div><dt>Retention</dt><dd>30 daily copies</dd></div>
                            <div><dt>Latest size</dt><dd>42.8 MB</dd></div>
                        </dl>
                        <button className="request-cancel-button" onClick={createBackup} type="button">Run Backup Now</button>
                    </div>
                </section>

                <section className="admin-panel health-panel">
                    <div className="admin-panel-header"><h2>Maintenance Mode</h2><span>{maintenanceMode ? 'Enabled' : 'Disabled'}</span></div>
                    <div className="health-panel-body">
                        <p>Prevent non-administrator transactions during planned system maintenance.</p>
                        <button
                            aria-checked={maintenanceMode}
                            className={`health-maintenance-toggle${maintenanceMode ? ' is-enabled' : ''}`}
                            onClick={() => {
                                setMaintenanceMode((current) => {
                                    const nextValue = !current;
                                    setNotice(nextValue ? 'Maintenance mode enabled.' : 'Maintenance mode disabled.');
                                    return nextValue;
                                });
                            }}
                            role="switch"
                            type="button"
                        >
                            {maintenanceMode ? 'Maintenance mode enabled' : 'Maintenance mode disabled'}
                        </button>
                    </div>
                </section>
            </div>

            {notice && (
                <div className="admin-control-feedback" role="status"><Icon name="check" size={17} /><span>{notice}</span></div>
            )}
        </div>
    );
};

export default SystemHealth;
