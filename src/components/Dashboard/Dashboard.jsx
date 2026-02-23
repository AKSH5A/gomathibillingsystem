import React, { useState, useEffect } from 'react';
import { TrendingUp, Package, AlertTriangle, Calendar, Eye } from 'lucide-react';
import excelService from '../../services/excelService';
import inventoryService from '../../services/inventoryService';
import InvoicePreview from '../Billing/InvoicePreview';
import './Dashboard.css';

function Dashboard() {
    const [stats, setStats] = useState({
        todaySales: 0,
        totalProducts: 0,
        lowStock: 0,
        expiring: 0
    });
    const [recentInvoices, setRecentInvoices] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedInvoice, setSelectedInvoice] = useState(null);

    useEffect(() => {
        loadDashboardData();

        const syncChannel = new BroadcastChannel('gomathi_sync');

        const handleSync = (event) => {
            if (event.data === 'data-updated') {
                console.log('Dashboard: Sync update detected, refreshing...');
                loadDashboardData();
            }
        };

        const handleDataUpdate = () => {
            console.log('Dashboard: Local data update detected, refreshing...');
            loadDashboardData();
        };

        // Polling for cross-device updates (every 10 seconds)
        const pollInterval = setInterval(() => {
            console.log('Dashboard: Polling for updates...');
            loadDashboardData();
        }, 10000);

        window.addEventListener('data-updated', handleDataUpdate);
        syncChannel.addEventListener('message', handleSync);

        return () => {
            window.removeEventListener('data-updated', handleDataUpdate);
            syncChannel.removeEventListener('message', handleSync);
            syncChannel.close();
            clearInterval(pollInterval);
        };
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);

            // Get inventory summary
            const summary = await inventoryService.getInventorySummary();

            // Get today's invoices
            const invoices = await excelService.getInvoices();
            const today = new Date().toISOString().split('T')[0];
            const todayInvoices = invoices.filter(inv =>
                inv.Date?.startsWith(today)
            );

            const todaySales = todayInvoices.reduce((sum, inv) => sum + (Number(inv.GrandTotal) || 0), 0);

            // Get alerts
            const lowStock = await inventoryService.getLowStockProducts();
            const expiring = await inventoryService.getExpiringProducts(30);
            const expired = await inventoryService.getExpiredProducts();

            const alertsList = [
                ...expired.map(p => ({ type: 'error', message: `${p.ProductName} has expired!` })),
                ...expiring.filter(p => p.urgency === 'critical').map(p =>
                    ({ type: 'warning', message: `${p.ProductName} expires in ${p.daysUntilExpiry} days` })
                ),
                ...lowStock.slice(0, 3).map(p =>
                    ({ type: 'info', message: `${p.ProductName} is low on stock (${p.Stock} remaining)` })
                )
            ];

            setStats({
                todaySales: Number(todaySales).toFixed(2),
                totalProducts: summary?.totalProducts || 0,
                lowStock: summary?.lowStockCount || 0,
                expiring: summary?.expiringCount || 0
            });

            setRecentInvoices(invoices.slice(0, 5));
            setAlerts(alertsList.slice(0, 5));
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewInvoice = async (invoice) => {
        try {
            if (!invoice.Items || invoice.Items.length === 0) {
                const items = await excelService.getInvoiceItems(invoice.InvoiceNumber);
                setSelectedInvoice({ ...invoice, Items: items });
            } else {
                setSelectedInvoice(invoice);
            }
        } catch (error) {
            console.error('Error loading invoice items:', error);
            alert('Failed to load invoice details');
        }
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1>Dashboard</h1>
                <p>Welcome to Gomathi Surgicals Billing System</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card stat-primary">
                    <div className="stat-icon">
                        <TrendingUp size={32} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Today's Sales</p>
                        <h2 className="stat-value">₹{stats.todaySales}</h2>
                    </div>
                </div>

                <div className="stat-card stat-success">
                    <div className="stat-icon">
                        <Package size={32} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Total Products</p>
                        <h2 className="stat-value">{stats.totalProducts}</h2>
                    </div>
                </div>

                <div className="stat-card stat-warning">
                    <div className="stat-icon">
                        <AlertTriangle size={32} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Low Stock Items</p>
                        <h2 className="stat-value">{stats.lowStock}</h2>
                    </div>
                </div>

                <div className="stat-card stat-error">
                    <div className="stat-icon">
                        <Calendar size={32} />
                    </div>
                    <div className="stat-content">
                        <p className="stat-label">Expiring Soon</p>
                        <h2 className="stat-value">{stats.expiring}</h2>
                    </div>
                </div>
            </div>

            <div className="dashboard-content">
                <div className="dashboard-section">
                    <h3>Alerts & Notifications</h3>
                    <div className="alerts-container">
                        {alerts.length === 0 ? (
                            <p className="no-data">No alerts at this time</p>
                        ) : (
                            alerts.map((alert, index) => (
                                <div key={index} className={`alert alert-${alert.type}`}>
                                    {alert.message}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="dashboard-section">
                    <h3>Recent Invoices</h3>
                    <div className="table-container">
                        {recentInvoices.length === 0 ? (
                            <p className="no-data">No invoices yet</p>
                        ) : (
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Invoice #</th>
                                        <th>Date</th>
                                        <th>Customer</th>
                                        <th>Amount</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentInvoices.map((invoice, index) => (
                                        <tr key={index}>
                                            <td>{invoice.InvoiceNumber}</td>
                                            <td>{new Date(invoice.Date).toLocaleDateString('en-GB')}</td>
                                            <td>{invoice.CustomerName || 'Walk-in'}</td>
                                            <td>₹{Number(invoice.GrandTotal || 0).toFixed(2)}</td>
                                            <td>
                                                <button
                                                    className="btn btn-sm btn-primary"
                                                    onClick={() => handleViewInvoice(invoice)}
                                                    title="View Invoice"
                                                >
                                                    <Eye size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {selectedInvoice && (
                <InvoicePreview
                    invoice={selectedInvoice}
                    onClose={() => setSelectedInvoice(null)}
                    onComplete={() => setSelectedInvoice(null)}
                />
            )}
        </div>
    );
}

export default Dashboard;
