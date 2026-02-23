import React, { useState, useEffect } from 'react';
import { TrendingUp, Package, ShoppingCart, Search, Trash2, Plus, Minus, User, Eye, X, AlertOctagon } from 'lucide-react';
import BarcodeScanner from './BarcodeScanner';
import InvoicePreview from './InvoicePreview';
import excelService from '../../services/excelService';
import './BillingPage.css';

function BillingPage() {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [customerDetails, setCustomerDetails] = useState({
        name: '',
        mobile: '',
        doctor: ''
    });
    const [gstRate, setGstRate] = useState(0);
    const [discountType, setDiscountType] = useState('percentage');
    const [discountValue, setDiscountValue] = useState(0);
    const [roundOff, setRoundOff] = useState(true);
    const [showInvoice, setShowInvoice] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);

    // Initialize sync channel
    const syncChannel = React.useMemo(() => new BroadcastChannel('gomathi_sync'), []);
    const [invoiceData, setInvoiceData] = useState(null);

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            const results = products.filter(p =>
                p.ProductName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.Barcode?.toLowerCase().includes(searchQuery.toLowerCase())
            ).slice(0, 5);
            setSearchResults(results);
        } else {
            setSearchResults([]);
        }
    }, [searchQuery, products]);

    useEffect(() => {
        const handleSyncMessage = (event) => {
            if (event.data === 'data-updated') {
                loadProducts();
            }
        };

        const handleDataUpdate = () => {
            console.log('BillingPage: Local data update detected, refreshing products...');
            loadProducts();
        };

        const handleStorageChange = (event) => {
            if (event.key === 'gomathi_sync_time') {
                console.log('BillingPage: Storage update detected, refreshing products...');
                loadProducts();
            }
        };

        syncChannel.addEventListener('message', handleSyncMessage);
        window.addEventListener('data-updated', handleDataUpdate);
        window.addEventListener('storage', handleStorageChange);

        return () => {
            syncChannel.removeEventListener('message', handleSyncMessage);
            window.removeEventListener('data-updated', handleDataUpdate);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [syncChannel]);

    // Lookup customer by mobile number
    useEffect(() => {
        const lookupCustomer = async () => {
            if (customerDetails.mobile && customerDetails.mobile.length >= 10) {
                try {
                    const name = await excelService.getCustomerByMobile(customerDetails.mobile);
                    if (name && !customerDetails.name) {
                        setCustomerDetails(prev => ({ ...prev, name }));
                    }
                } catch (error) {
                    console.error('Customer lookup failed:', error);
                }
            }
        };

        const timer = setTimeout(lookupCustomer, 500);
        return () => clearTimeout(timer);
    }, [customerDetails.mobile]);

    const isExpired = (expiryDate) => {
        if (!expiryDate) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return new Date(expiryDate) < today;
    };

    const loadProducts = async () => {
        try {
            const data = await excelService.getProducts();
            setProducts(data);
        } catch (error) {
            console.error('Error loading products:', error);
        }
    };

    const handleBarcodeScanned = (barcode) => {
        const product = products.find(p => p.Barcode === barcode);
        if (product) {
            if (isExpired(product.ExpiryDate)) {
                alert('CRITICAL: Product "' + product.ProductName + '" is EXPIRED and cannot be billed!');
                return;
            }
            addToCart(product);
        } else {
            alert('Product not found with barcode: ' + barcode);
        }
    };

    const addToCart = (product) => {
        if (isExpired(product.ExpiryDate)) {
            alert('Cannot add expired product to cart');
            return;
        }
        if (product.Stock <= 0) {
            alert('Product is out of stock');
            return;
        }

        const existingItem = cart.find(item => item.Barcode === product.Barcode);

        if (existingItem) {
            if (existingItem.quantity >= product.Stock) {
                alert('Cannot add more than available stock');
                return;
            }
            updateQuantity(product.Barcode, existingItem.quantity + 1);
        } else {
            setCart([...cart, {
                ...product,
                quantity: 1,
                subtotal: product.SellingPrice
            }]);
        }

        setSearchQuery('');
        setSearchResults([]);
    };

    const updateQuantity = (barcode, newQuantity) => {
        const product = products.find(p => p.Barcode === barcode);

        if (newQuantity > product.Stock) {
            alert('Cannot exceed available stock');
            return;
        }

        if (newQuantity <= 0) {
            removeFromCart(barcode);
            return;
        }

        setCart(cart.map(item =>
            item.Barcode === barcode
                ? { ...item, quantity: newQuantity, subtotal: item.SellingPrice * newQuantity }
                : item
        ));
    };

    const removeFromCart = (barcode) => {
        setCart(cart.filter(item => item.Barcode !== barcode));
    };

    const calculateTotals = () => {
        const subtotal = cart.reduce((sum, item) => sum + (Number(item.subtotal) || 0), 0);

        let discount = 0;
        if (discountType === 'percentage') {
            discount = (subtotal * discountValue) / 100;
        } else {
            discount = discountValue;
        }

        const afterDiscount = subtotal - discount;
        const gst = (afterDiscount * gstRate) / 100;
        const total = afterDiscount + gst;
        const grandTotal = roundOff ? Math.round(total) : total;
        const roundOffAmount = roundOff ? grandTotal - total : 0;

        return {
            subtotal: subtotal.toFixed(2),
            discount: discount.toFixed(2),
            gst: gst.toFixed(2),
            total: total.toFixed(2),
            roundOffAmount: roundOffAmount.toFixed(2),
            grandTotal: grandTotal.toFixed(2)
        };
    };

    const handleGenerateInvoice = async () => {
        if (!customerDetails.name?.trim() || !customerDetails.mobile?.trim() || !customerDetails.doctor?.trim()) {
            alert('Required: Please fill Customer Name, Mobile Number, and Doctor Name.');
            return;
        }

        if (cart.length === 0) {
            alert('Cart is empty. Please add products first.');
            return;
        }

        try {
            const totals = calculateTotals();
            const invoiceNumber = await excelService.getNextInvoiceNumber();

            const invoice = {
                InvoiceNumber: invoiceNumber,
                Date: new Date().toISOString(),
                CustomerName: customerDetails.name || 'Walk-in Customer',
                CustomerMobile: customerDetails.mobile || '',
                DoctorName: customerDetails.doctor || '',
                Items: cart,
                Subtotal: parseFloat(totals.subtotal),
                Discount: parseFloat(totals.discount),
                GST: parseFloat(totals.gst),
                GSTRate: gstRate,
                RoundOff: parseFloat(totals.roundOffAmount),
                GrandTotal: parseFloat(totals.grandTotal)
            };

            setInvoiceData(invoice);
            setShowInvoice(true);
        } catch (error) {
            console.error('Error generating invoice:', error);
            alert('Failed to generate invoice');
        }
    };

    const handleInvoiceComplete = async () => {
        try {
            // Save invoice
            await excelService.addInvoice(invoiceData);

            // Reduce stock for each item
            for (const item of cart) {
                await excelService.reduceStock(item.Barcode, item.quantity);
            }

            alert('Invoice saved successfully!');

            // Reset form
            setCart([]);
            setCustomerDetails({ name: '', mobile: '', doctor: '' });
            setDiscountValue(0);
            setGstRate(0);
            setShowInvoice(false);
            setInvoiceData(null);

            // Reload products to update stock locally
            loadProducts();
        } catch (error) {
            console.error('Error saving invoice:', error);
            alert('Failed to save invoice: ' + error.message);
        }
    };

    const totals = calculateTotals();

    return (
        <div className="billing-page">
            <div className="billing-header">
                <h1>Billing</h1>
                <p>Create new invoice</p>
            </div>

            <div className="billing-container">
                <div className="billing-left">
                    <BarcodeScanner onBarcodeScanned={handleBarcodeScanned} />

                    <div className="product-search">
                        <div className="search-input-container">
                            <Search size={20} />
                            <input
                                type="text"
                                className="input"
                                placeholder="Search product by name or barcode..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        {searchResults.length > 0 && (
                            <div className="search-results">
                                {searchResults.map((product, index) => {
                                    const expired = isExpired(product.ExpiryDate);
                                    return (
                                        <div
                                            key={index}
                                            className={`search-result-item ${expired ? 'expired-item' : ''}`}
                                            onClick={() => !expired && addToCart(product)}
                                        >
                                            <div className="res-info">
                                                <p className="res-name">{product.ProductName}</p>
                                                <p className="res-meta">
                                                    Stock: {product.Stock} | Price: ₹{product.SellingPrice}
                                                    {product.ExpiryDate && ` | Exp: ${new Date(product.ExpiryDate).toLocaleDateString('en-GB')}`}
                                                </p>
                                            </div>
                                            {expired ? (
                                                <span className="expired-label">EXPIRED</span>
                                            ) : (
                                                <button className="btn-icon btn-icon-primary">
                                                    <Plus size={16} />
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="cart-section">
                        <h3>Cart Items</h3>
                        {cart.length === 0 ? (
                            <p className="empty-cart">Cart is empty. Scan or search products to add.</p>
                        ) : (
                            <div className="cart-items">
                                {cart.map((item, index) => (
                                    <div key={index} className="cart-item">
                                        <div className="cart-item-info">
                                            <p className="cart-item-name">{item.ProductName}</p>
                                            <p className="cart-item-price">₹{item.SellingPrice} each</p>
                                        </div>
                                        <div className="cart-item-controls">
                                            <button
                                                className="btn-qty"
                                                onClick={() => updateQuantity(item.Barcode, item.quantity - 1)}
                                            >
                                                <Minus size={16} />
                                            </button>
                                            <span className="cart-item-qty">{item.quantity}</span>
                                            <button
                                                className="btn-qty"
                                                onClick={() => updateQuantity(item.Barcode, item.quantity + 1)}
                                            >
                                                <Plus size={16} />
                                            </button>
                                            <button
                                                className="btn-remove"
                                                onClick={() => removeFromCart(item.Barcode)}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        <div className="cart-item-subtotal">
                                            ₹{Number(item.subtotal || 0).toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="billing-right">
                    <div className="customer-details">
                        <h3>Customer Details <span className="required-note">(All fields required)</span></h3>
                        <div className="form-group">
                            <label>Customer Name <span className="required-asterisk">*</span></label>
                            <input
                                type="text"
                                className="input"
                                value={customerDetails.name}
                                onChange={(e) => setCustomerDetails({ ...customerDetails, name: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Mobile Number <span className="required-asterisk">*</span></label>
                            <input
                                type="tel"
                                className="input"
                                value={customerDetails.mobile}
                                onChange={(e) => setCustomerDetails({ ...customerDetails, mobile: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Doctor Name <span className="required-asterisk">*</span></label>
                            <input
                                type="text"
                                className="input"
                                value={customerDetails.doctor}
                                onChange={(e) => setCustomerDetails({ ...customerDetails, doctor: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="billing-calculations">
                        <h3>Billing Summary</h3>

                        <div className="calc-row">
                            <span>Subtotal:</span>
                            <span>₹{totals.subtotal}</span>
                        </div>

                        <div className="form-group">
                            <label>GST Rate (%)</label>
                            <select
                                className="select"
                                value={gstRate}
                                onChange={(e) => setGstRate(parseFloat(e.target.value))}
                            >
                                <option value="0">No GST</option>
                                <option value="5">5%</option>
                                <option value="12">12%</option>
                                <option value="18">18%</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Discount</label>
                            <div className="discount-inputs">
                                <select
                                    className="select"
                                    value={discountType}
                                    onChange={(e) => setDiscountType(e.target.value)}
                                >
                                    <option value="percentage">%</option>
                                    <option value="flat">₹</option>
                                </select>
                                <input
                                    type="number"
                                    className="input"
                                    value={discountValue}
                                    onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                                    min="0"
                                />
                            </div>
                        </div>

                        <div className="calc-row">
                            <span>Discount:</span>
                            <span>- ₹{totals.discount}</span>
                        </div>

                        <div className="calc-row">
                            <span>GST ({gstRate}%):</span>
                            <span>₹{totals.gst}</span>
                        </div>

                        <div className="form-group">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={roundOff}
                                    onChange={(e) => setRoundOff(e.target.checked)}
                                />
                                Round Off
                            </label>
                        </div>

                        {roundOff && (
                            <div className="calc-row">
                                <span>Round Off:</span>
                                <span>{totals.roundOffAmount >= 0 ? '+' : ''} ₹{totals.roundOffAmount}</span>
                            </div>
                        )}

                        <div className="calc-row grand-total">
                            <span>Grand Total:</span>
                            <span>₹{totals.grandTotal}</span>
                        </div>

                        <button
                            className="btn btn-success w-full"
                            onClick={handleGenerateInvoice}
                            disabled={
                                !customerDetails.name?.trim() ||
                                !customerDetails.mobile?.trim() ||
                                !customerDetails.doctor?.trim()
                            }
                        >
                            Generate Invoice
                        </button>
                        {(!customerDetails.name?.trim() || !customerDetails.mobile?.trim() || !customerDetails.doctor?.trim()) && (
                            <p className="required-note mt-1 text-center">
                                * Fill Name, Mobile, and Doctor to enable
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {showInvoice && invoiceData && (
                <InvoicePreview
                    invoice={invoiceData}
                    onClose={() => setShowInvoice(false)}
                    onComplete={handleInvoiceComplete}
                />
            )}
        </div>
    );
}

export default BillingPage;
