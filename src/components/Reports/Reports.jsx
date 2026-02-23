import React, { useState, useEffect } from 'react';
import { FileText, Download, Calendar, Eye } from 'lucide-react';
import excelService from '../../services/excelService';
import InvoicePreview from '../Billing/InvoicePreview';
import * as XLSX from 'xlsx';
import './Reports.css';

function Reports() {
    const [reportType, setReportType] = useState('sales');
    const [dateRange, setDateRange] = useState({
        start: new Date().toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
    });
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    useEffect(() => {
        const syncChannel = new BroadcastChannel('gomathi_sync');

        const handleSync = (event) => {
            if (event.data === 'data-updated') {
                console.log('Reports: Sync update detected, refreshing current report...');
                handleGenerateReport();
            }
        };

        const handleDataUpdate = () => {
            console.log('Reports: Local data update detected, refreshing current report...');
            handleGenerateReport();
        };

        window.addEventListener('data-updated', handleDataUpdate);
        syncChannel.addEventListener('message', handleSync);

        return () => {
            window.removeEventListener('data-updated', handleDataUpdate);
            syncChannel.removeEventListener('message', handleSync);
            syncChannel.close();
        };
    }, [reportType, dateRange]); // Re-bind if report params change

    const generateSalesReport = async () => {
        setLoading(true);
        try {
            const invoices = await excelService.getInvoices();
            const filtered = invoices.filter(inv => {
                if (!inv.Date) return false;
                try {
                    const invDate = new Date(inv.Date).toISOString().split('T')[0];
                    return invDate >= dateRange.start && invDate <= dateRange.end;
                } catch (e) {
                    console.warn('Reports: Invalid date encountered:', inv.Date);
                    return false;
                }
            });

            const totalSales = filtered.reduce((sum, inv) => sum + (Number(inv.GrandTotal) || 0), 0);
            const totalInvoices = filtered.length;
            const totalItems = filtered.reduce((sum, inv) =>
                sum + (inv.Items?.length || 0), 0
            );

            setReportData({
                type: 'sales',
                invoices: filtered,
                summary: {
                    totalSales: Number(totalSales).toFixed(2),
                    totalInvoices,
                    totalItems,
                    avgInvoiceValue: (Number(totalSales) / (totalInvoices || 1)).toFixed(2)
                }
            });
        } catch (error) {
            console.error('Error generating sales report:', error);
            alert('Failed to generate sales report');
        } finally {
            setLoading(false);
        }
    };

    const generateInventoryReport = async (type) => {
        setLoading(true);
        try {
            let data = [];
            let title = '';

            if (type === 'lowstock') {
                data = await excelService.getLowStockProducts();
                title = 'Low Stock Products';
            } else if (type === 'expiring') {
                data = await excelService.getExpiringProducts(90);
                title = 'Expiring Products (Next 90 days)';
            } else if (type === 'expired') {
                data = await excelService.getExpiredProducts();
                title = 'Expired Products';
            }

            setReportData({
                type: 'inventory',
                title,
                products: data
            });
        } catch (error) {
            console.error('Error generating inventory report:', error);
            alert('Failed to generate inventory report');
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

    const handleGenerateReport = () => {
        if (reportType === 'sales') {
            generateSalesReport();
        } else {
            generateInventoryReport(reportType);
        }
    };

    const exportToExcel = () => {
        if (!reportData) return;

        let ws;
        let filename;

        if (reportData.type === 'sales') {
            const exportData = reportData.invoices.map(inv => ({
                'Invoice Number': inv.InvoiceNumber,
                'Date': new Date(inv.Date).toLocaleDateString('en-GB'),
                'Customer': inv.CustomerName || 'Walk-in',
                'Items': inv.Items?.length || 0,
                'Subtotal': inv.Subtotal,
                'Discount': inv.Discount,
                'GST': inv.GST,
                'Grand Total': inv.GrandTotal
            }));
            ws = XLSX.utils.json_to_sheet(exportData);
            filename = `Sales_Report_${dateRange.start}_to_${dateRange.end}.xlsx`;
        } else {
            const exportData = reportData.products.map(p => ({
                'Product Name': p.ProductName,
                'Barcode': p.Barcode,
                'Category': p.Category,
                'Stock': p.Stock,
                'Cost Price': p.CostPrice,
                'Selling Price': p.SellingPrice,
                'Expiry Date': p.ExpiryDate ? new Date(p.ExpiryDate).toLocaleDateString('en-GB') : 'N/A'
            }));
            ws = XLSX.utils.json_to_sheet(exportData);
            filename = `${reportData.title.replace(/\s+/g, '_')}.xlsx`;
        }

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Report');
        XLSX.writeFile(wb, filename);
    };

    return (
        <div className="reports-page">
            <div className="reports-header">
                <div>
                    <h1>Reports</h1>
                    <p>Generate and export business reports</p>
                </div>
            </div>

            <div className="reports-controls">
                <div className="report-type-selector">
                    <label>Report Type</label>
                    <select
                        className="select"
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value)}
                    >
                        <option value="sales">Sales Report</option>
                        <option value="lowstock">Low Stock Report</option>
                        <option value="expiring">Expiring Products</option>
                        <option value="expired">Expired Products</option>
                    </select>
                </div>

                {reportType === 'sales' && (
                    <div className="date-range-selector">
                        <div className="form-group">
                            <label>Start Date</label>
                            <input
                                type="date"
                                className="input"
                                value={dateRange.start}
                                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>End Date</label>
                            <input
                                type="date"
                                className="input"
                                value={dateRange.end}
                                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                            />
                        </div>
                    </div>
                )}

                <button
                    className="btn btn-primary"
                    onClick={handleGenerateReport}
                    disabled={loading}
                >
                    <FileText size={20} />
                    {loading ? 'Generating...' : 'Generate Report'}
                </button>
            </div>

            {reportData && (
                <div className="report-results">
                    <div className="report-header-actions">
                        <h2>{reportData.title || 'Sales Report'}</h2>
                        <button className="btn btn-success" onClick={exportToExcel}>
                            <Download size={20} />
                            Export to Excel
                        </button>
                    </div>

                    {reportData.type === 'sales' && (
                        <>
                            <div className="report-summary">
                                <div className="summary-card">
                                    <p className="summary-label">Total Sales</p>
                                    <p className="summary-value">₹{reportData.summary.totalSales}</p>
                                </div>
                                <div className="summary-card">
                                    <p className="summary-label">Total Invoices</p>
                                    <p className="summary-value">{reportData.summary.totalInvoices}</p>
                                </div>
                                <div className="summary-card">
                                    <p className="summary-label">Total Items Sold</p>
                                    <p className="summary-value">{reportData.summary.totalItems}</p>
                                </div>
                                <div className="summary-card">
                                    <p className="summary-label">Avg Invoice Value</p>
                                    <p className="summary-value">₹{reportData.summary.avgInvoiceValue}</p>
                                </div>
                            </div>

                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Invoice #</th>
                                        <th>Date</th>
                                        <th>Customer</th>
                                        <th>Items</th>
                                        <th>Subtotal</th>
                                        <th>Discount</th>
                                        <th>GST</th>
                                        <th>Grand Total</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportData.invoices.map((inv, index) => (
                                        <tr key={index}>
                                            <td>{inv.InvoiceNumber}</td>
                                            <td>{new Date(inv.Date).toLocaleDateString('en-GB')}</td>
                                            <td>{inv.CustomerName || 'Walk-in'}</td>
                                            <td>{inv.Items?.length || 0}</td>
                                            <td>₹{Number(inv.Subtotal || 0).toFixed(2)}</td>
                                            <td>₹{Number(inv.Discount || 0).toFixed(2)}</td>
                                            <td>₹{Number(inv.GST || 0).toFixed(2)}</td>
                                            <td>₹{Number(inv.GrandTotal || 0).toFixed(2)}</td>
                                            <td>
                                                <button
                                                    className="btn btn-sm btn-primary"
                                                    onClick={() => handleViewInvoice(inv)}
                                                    title="View Invoice"
                                                >
                                                    <Eye size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </>
                    )}

                    {reportData.type === 'inventory' && (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Product Name</th>
                                    <th>Barcode</th>
                                    <th>Category</th>
                                    <th>Stock</th>
                                    <th>Cost Price</th>
                                    <th>Selling Price</th>
                                    <th>Expiry Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.products.map((product, index) => (
                                    <tr key={index}>
                                        <td>{product.ProductName}</td>
                                        <td>{product.Barcode}</td>
                                        <td>{product.Category}</td>
                                        <td>{product.Stock}</td>
                                        <td>₹{Number(product.CostPrice || 0).toFixed(2)}</td>
                                        <td>₹{Number(product.SellingPrice || 0).toFixed(2)}</td>
                                        <td>
                                            {product.ExpiryDate
                                                ? new Date(product.ExpiryDate).toLocaleDateString('en-GB')
                                                : 'N/A'
                                            }
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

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

export default Reports;
