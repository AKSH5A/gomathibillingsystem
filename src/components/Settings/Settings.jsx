import React from 'react';
import { Settings as SettingsIcon, Database, Globe } from 'lucide-react';
import excelService from '../../services/excelService';
import authService from '../../services/authService';
import './Settings.css';

function Settings() {
    const [mysqlStatus, setMysqlStatus] = React.useState('checking');
    const [syncing, setSyncing] = React.useState(false);
    const currentUser = authService.getCurrentUser();
    const isElectronMode = excelService.isElectronMode;

    React.useEffect(() => {
        const checkStatus = async () => {
            try {
                const isConfigured = isElectronMode && await (await import('../../services/mysqlService')).default.isConfigured();
                setMysqlStatus(isConfigured ? 'connected' : 'disconnected');
            } catch (e) {
                setMysqlStatus('error');
            }
        };
        checkStatus();
    }, []);

    const handleBackup = async () => {
        try {
            const result = await excelService.backupNow();
            if (result.success) {
                alert('Backup created successfully!\nLocation: ' + result.path);
            } else {
                alert('Backup failed: ' + result.error);
            }
        } catch (error) {
            console.error('Backup error:', error);
            alert('Failed to create backup');
        }
    };

    const handleSync = async () => {
        if (!window.confirm('This will move all products and invoices from your Browser session into the MySQL database. Continue?')) {
            return;
        }

        setSyncing(true);
        try {
            const mysql = (await import('../../services/mysqlService')).default;
            const results = await mysql.syncLocalDataToMySQL();
            alert(`Sync completed!\n- Products added: ${results.products}\n- Invoices added: ${results.invoices}\n\n${results.errors.length > 0 ? 'Note: Some errors occurred (check console)' : ''}`);
        } catch (error) {
            console.error('Manual sync failed:', error);
            alert('Sync failed: ' + error.message);
        } finally {
            setSyncing(false);
        }
    };

    return (
        <div className="settings-page">
            <div className="settings-header">
                <h1>Settings</h1>
                <p>Application settings and configuration</p>
            </div>

            <div className="settings-section">
                <div className="section-header">
                    <SettingsIcon size={24} />
                    <h2>User Information</h2>
                </div>
                <div className="settings-content">
                    <div className="info-row">
                        <span className="info-label">Username:</span>
                        <span className="info-value">{currentUser?.username}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Name:</span>
                        <span className="info-value">{currentUser?.name}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Role:</span>
                        <span className="info-value">
                            <span className="badge badge-info">{currentUser?.role}</span>
                        </span>
                    </div>
                </div>
            </div>

            <div className="settings-section">
                <div className="section-header">
                    <Database size={24} />
                    <h2>Database Management</h2>
                </div>
                <div className="settings-content">
                    <div className="database-actions">
                        <div className="action-item">
                            <h3>Data Backup</h3>
                            <p className="section-description">
                                Create a manual backup of your database. Automatic backups are created daily.
                            </p>
                            <button className="btn btn-primary" onClick={handleBackup}>
                                Create Backup Now
                            </button>
                        </div>

                        <div className="action-item" style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
                            <h3>Sync Browser Data to MySQL</h3>
                            {isElectronMode ? (
                                <>
                                    <p className="section-description">
                                        Use this to move data accidentslly saved in browser sessions into your MySQL database.
                                    </p>
                                    <button
                                        className={`btn ${syncing ? 'btn-secondary' : 'btn-success'}`}
                                        onClick={handleSync}
                                        disabled={syncing}
                                    >
                                        {syncing ? 'Syncing...' : 'Sync Now to MySQL'}
                                    </button>
                                </>
                            ) : (
                                <div style={{ backgroundColor: '#f0f9ff', padding: '15px', borderRadius: '8px', border: '1px solid #bae6fd' }}>
                                    <p style={{ color: '#0369a1', fontWeight: '600', marginBottom: '8px' }}>
                                        <Globe size={16} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                                        Browser Mode Detected
                                    </p>
                                    <p className="section-description" style={{ color: '#0c4a6e' }}>
                                        To sync your current data to MySQL, please <strong>open the Gomathi Billing Desktop App</strong>.
                                        This browser window cannot connect to your database.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="settings-section">
                <div className="section-header">
                    <SettingsIcon size={24} />
                    <h2>Application Information</h2>
                </div>
                <div className="settings-content">
                    <div className="info-row">
                        <span className="info-label">Application:</span>
                        <span className="info-value">Gomathi Surgicals Billing System</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Version:</span>
                        <span className="info-value">1.0.0</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Environment:</span>
                        <span className="info-value">
                            {isElectronMode ? (
                                <span style={{ color: '#10b981', fontWeight: '600' }}>Desktop Mode</span>
                            ) : (
                                <span style={{ color: '#3b82f6', fontWeight: '600' }}>Browser Mode</span>
                            )}
                        </span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Database:</span>
                        <span className="info-value">
                            {mysqlStatus === 'connected' ? 'MySQL (Connected)' :
                                mysqlStatus === 'disconnected' ? 'Excel (MySQL Disconnected)' :
                                    mysqlStatus === 'error' ? 'Database Error' : 'Checking Status...'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="settings-section">
                <div className="section-header">
                    <h2>Keyboard Shortcuts</h2>
                </div>
                <div className="settings-content">
                    <div className="shortcuts-grid">
                        <div className="shortcut-item">
                            <kbd>F1</kbd>
                            <span>Go to Billing</span>
                        </div>
                        <div className="shortcut-item">
                            <kbd>F2</kbd>
                            <span>Go to Products</span>
                        </div>
                        <div className="shortcut-item">
                            <kbd>F3</kbd>
                            <span>Go to Reports</span>
                        </div>
                        <div className="shortcut-item">
                            <kbd>Ctrl</kbd> + <kbd>P</kbd>
                            <span>Print Invoice</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Settings;
