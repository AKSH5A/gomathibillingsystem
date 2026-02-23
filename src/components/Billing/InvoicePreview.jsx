import React from 'react';
import { X, Printer } from 'lucide-react';
import './InvoicePreview.css';

function InvoicePreview({ invoice, onClose, onComplete }) {
    const handlePrint = () => {
        window.print();
    };

    const handleSave = () => {
        onComplete();
    };

    return (
        <div className="invoice-modal-overlay">
            <div className="invoice-modal-content">
                <div className="invoice-actions no-print">
                    <button className="btn btn-primary" onClick={handlePrint}>
                        <Printer size={20} />
                        Print Invoice
                    </button>
                    <button className="btn btn-success" onClick={handleSave}>
                        Save & Complete
                    </button>
                    <button className="btn btn-secondary" onClick={onClose}>
                        <X size={20} />
                        Close
                    </button>
                </div>

                <div className="invoice-container">
                    <div className="invoice-header">
                        <div className="company-info">
                            <h1>GOMATHI SURGICALS</h1>
                            <p className="company-subtitle">Medical & Surgical Billing System</p>
                            <p className="company-address">
                                526, First Floor Of Aazhi Dental Care<br />
                                Opp.to NSR Bakery, Marudhamalai Main Road<br />
                                P.N.Pudur, Coimbatore - 641041<br />
                                Phone: +91 98422 50600<br />
                                GST No: 33XXXXX1234X1ZX
                            </p>
                        </div>
                        <div className="invoice-meta">
                            <h2>INVOICE</h2>
                            <p><strong>Invoice #:</strong> {invoice.InvoiceNumber}</p>
                            <p><strong>Date:</strong> {new Date(invoice.Date).toLocaleDateString('en-GB')}</p>
                            <p><strong>Time:</strong> {new Date(invoice.Date).toLocaleTimeString()}</p>
                        </div>
                    </div>

                    <div className="invoice-customer">
                        <h3>Bill To:</h3>
                        <p><strong>{invoice.CustomerName}</strong></p>
                        {invoice.CustomerMobile && <p>Mobile: {invoice.CustomerMobile}</p>}
                        {invoice.DoctorName && <p>Prescribed by: Dr. {invoice.DoctorName}</p>}
                    </div>

                    <table className="invoice-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Product Name</th>
                                <th>Batch</th>
                                <th>Qty</th>
                                <th>Price</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(invoice.Items || []).map((item, index) => (
                                <tr key={index}>
                                    <td>{index + 1}</td>
                                    <td>{item.ProductName}</td>
                                    <td>{item.BatchNumber || 'N/A'}</td>
                                    <td>{item.quantity}</td>
                                    <td>₹{Number(item.SellingPrice || 0).toFixed(2)}</td>
                                    <td>₹{Number(item.subtotal || 0).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="invoice-summary">
                        <div className="summary-row">
                            <span>Subtotal:</span>
                            <span>₹{Number(invoice.Subtotal || 0).toFixed(2)}</span>
                        </div>
                        {invoice.Discount > 0 && (
                            <div className="summary-row">
                                <span>Discount:</span>
                                <span>- ₹{Number(invoice.Discount || 0).toFixed(2)}</span>
                            </div>
                        )}
                        {invoice.GST > 0 && (
                            <div className="summary-row">
                                <span>GST ({invoice.GSTRate}%):</span>
                                <span>₹{Number(invoice.GST || 0).toFixed(2)}</span>
                            </div>
                        )}
                        {invoice.RoundOff !== 0 && (
                            <div className="summary-row">
                                <span>Round Off:</span>
                                <span>{invoice.RoundOff >= 0 ? '+' : ''} ₹{Number(invoice.RoundOff || 0).toFixed(2)}</span>
                            </div>
                        )}
                        <div className="summary-row grand-total">
                            <span>Grand Total:</span>
                            <span>₹{Number(invoice.GrandTotal || 0).toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="invoice-footer">
                        <p className="thank-you">Thank you for your business!</p>
                        <p className="footer-note">
                            This is a computer-generated invoice and does not require a signature.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default InvoicePreview;
