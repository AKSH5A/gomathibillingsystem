import React, { useState, useEffect } from 'react';
import excelService from '../../services/excelService';
import mysqlService from '../../services/mysqlService';
import { Database, AlertTriangle, ShieldCheck, Globe } from 'lucide-react';
import './DatabaseStatus.css';

const DatabaseStatus = () => {
    const [status, setStatus] = useState('checking');
    const [isElectron, setIsElectron] = useState(false);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const isEl = excelService.isElectronMode;
                setIsElectron(isEl);

                if (!isEl) { // Browser mode
                    try {
                        const isMySQL = await mysqlService.isConfigured();
                        if (isMySQL) {
                            setStatus('connected'); // Browser connected to MySQL
                        } else {
                            setStatus('browser'); // Browser, session only
                        }
                    } catch (e) {
                        console.error('Browser mode MySQL check failed:', e);
                        setStatus('error');
                    }
                } else { // Electron mode
                    const isConfigured = await mysqlService.isConfigured();
                    setStatus(isConfigured ? 'connected' : 'excel-fallback');
                }
            } catch (e) {
                console.error('Status check failed:', e);
                setStatus('error');
            }
        };

        checkStatus();
        const interval = setInterval(checkStatus, 10000); // Check every 10s
        return () => clearInterval(interval);
    }, []);

    const getStatusConfig = () => {
        switch (status) {
            case 'connected':
                return {
                    icon: <ShieldCheck className="status-icon success" />,
                    text: 'MySQL Connected',
                    desc: isElectron ? 'Data is being synced directly to MySQL.' : 'Browser connected to MySQL via local server.',
                    class: 'status-connected'
                };
            case 'excel-fallback':
                return {
                    icon: <AlertTriangle className="status-icon warning" />,
                    text: 'Desktop Mode - Excel Fallback',
                    class: 'status-warning',
                    desc: 'MySQL is NOT connected. Changes are saved to Excel file only.'
                };
            case 'browser':
                return {
                    icon: <Globe className="status-icon info" />,
                    text: 'Browser Mode - SESSION ONLY',
                    class: 'status-info',
                    desc: 'WARNING: Data is saved to your browser session ONLY. It will NOT sync to MySQL.'
                };
            case 'error':
                return {
                    icon: <AlertTriangle className="status-icon error" />,
                    text: 'Database Error',
                    class: 'status-error',
                    desc: 'There was an error connecting to the database system.'
                };
            default:
                return {
                    icon: <Database className="status-icon" />,
                    text: 'Checking Connectivity...',
                    class: 'status-checking',
                    desc: 'Verifying database connection status...'
                };
        }
    };

    const config = getStatusConfig();

    return (
        <div className={`db-status-banner ${config.class}`}>
            <div className="status-main">
                {config.icon}
                <span className="status-text">{config.text}</span>
            </div>
            <span className="status-desc">{config.desc}</span>
        </div>
    );
};

export default DatabaseStatus;
