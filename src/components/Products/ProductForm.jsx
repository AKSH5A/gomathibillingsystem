import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import excelService from '../../services/excelService';
import './ProductForm.css';

function ProductForm({ product, onClose }) {
    const [formData, setFormData] = useState({
        ProductName: '',
        ProductID: '',
        Barcode: '',
        BatchNumber: '',
        ExpiryDate: '',
        Category: 'Tablets',
        CostPrice: '',
        SellingPrice: '',
        Stock: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const categories = ['Tablets', 'Syrups', 'Surgical Items', 'Equipment'];

    useEffect(() => {
        if (product) {
            setFormData({
                ProductName: product.ProductName || '',
                ProductID: product.ProductID || '',
                Barcode: product.Barcode || '',
                BatchNumber: product.BatchNumber || '',
                ExpiryDate: product.ExpiryDate ? product.ExpiryDate.split('T')[0] : '',
                Category: product.Category || 'Tablets',
                CostPrice: product.CostPrice || '',
                SellingPrice: product.SellingPrice || '',
                Stock: product.Stock || ''
            });
        }
    }, [product]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Validate
            if (!formData.ProductName || !formData.Barcode) {
                throw new Error('Product Name and Barcode are required');
            }

            // Prepare data
            const productData = {
                ...formData,
                CostPrice: parseFloat(formData.CostPrice) || 0,
                SellingPrice: parseFloat(formData.SellingPrice) || 0,
                Stock: parseInt(formData.Stock) || 0
            };

            if (product) {
                // Update existing product
                await excelService.updateProduct(product.id, productData);
                alert('Product updated successfully');
            } else {
                // Add new product
                await excelService.addProduct(productData);
                alert('Product added successfully');
            }

            onClose(true); // Close and reload
        } catch (err) {
            console.error('Error saving product:', err);
            setError(err.message || 'Failed to save product');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={() => onClose(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{product ? 'Edit Product' : 'Add New Product'}</h2>
                    <button className="btn-close" onClick={() => onClose(false)}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="product-form">
                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="ProductName">Product Name *</label>
                            <input
                                id="ProductName"
                                name="ProductName"
                                type="text"
                                className="input"
                                value={formData.ProductName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="ProductID">Product ID</label>
                            <input
                                id="ProductID"
                                name="ProductID"
                                type="text"
                                className="input"
                                value={formData.ProductID}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="Barcode">Barcode *</label>
                            <input
                                id="Barcode"
                                name="Barcode"
                                type="text"
                                className="input"
                                value={formData.Barcode}
                                onChange={handleChange}
                                disabled={!!product}
                                required
                            />
                            {product && (
                                <small className="form-hint">Barcode cannot be changed</small>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="BatchNumber">Batch Number</label>
                            <input
                                id="BatchNumber"
                                name="BatchNumber"
                                type="text"
                                className="input"
                                value={formData.BatchNumber}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="Category">Category</label>
                            <select
                                id="Category"
                                name="Category"
                                className="select"
                                value={formData.Category}
                                onChange={handleChange}
                            >
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="ExpiryDate">Expiry Date</label>
                            <input
                                id="ExpiryDate"
                                name="ExpiryDate"
                                type="date"
                                className="input"
                                value={formData.ExpiryDate}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="CostPrice">Cost Price (₹)</label>
                            <input
                                id="CostPrice"
                                name="CostPrice"
                                type="number"
                                step="0.01"
                                className="input"
                                value={formData.CostPrice}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="SellingPrice">Selling Price (₹) *</label>
                            <input
                                id="SellingPrice"
                                name="SellingPrice"
                                type="number"
                                step="0.01"
                                className="input"
                                value={formData.SellingPrice}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="Stock">Stock Quantity *</label>
                            <input
                                id="Stock"
                                name="Stock"
                                type="number"
                                className="input"
                                value={formData.Stock}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => onClose(false)}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Saving...' : (product ? 'Update Product' : 'Add Product')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ProductForm;
