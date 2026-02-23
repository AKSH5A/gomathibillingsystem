import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, AlertCircle } from 'lucide-react';
import ProductForm from './ProductForm';
import excelService from '../../services/excelService';
import authService from '../../services/authService';
import './ProductList.css';

function ProductList() {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    const categories = [
        'All',
        'Tablets',
        'Syrups',
        'Surgical Items',
        'Equipment',
        'Ortho Support',
        'Feminine Hygiene',
        'Baby Hygiene',
        'Adult Hygiene',
        'Infusion Products',
        'Syringes',
        'IV & Scalp Set',
        'Surgical Disposables',
        'Urology Products',
        'Anaesthesia Products'
    ];

    useEffect(() => {
        loadProducts();

        const syncChannel = new BroadcastChannel('gomathi_sync');

        const handleSync = (event) => {
            if (event.data === 'data-updated') {
                console.log('ProductList: Sync update detected, refreshing...');
                loadProducts();
            }
        };

        const handleDataUpdate = () => {
            console.log('ProductList: Local data update detected, refreshing...');
            loadProducts();
        };

        // Polling for updates (every 30 seconds)
        const pollInterval = setInterval(() => {
            loadProducts();
        }, 30000);

        const handleStorageChange = (event) => {
            if (event.key === 'gomathi_sync_time') {
                console.log('ProductList: Storage update detected, refreshing...');
                loadProducts();
            }
        };

        window.addEventListener('data-updated', handleDataUpdate);
        window.addEventListener('storage', handleStorageChange);
        syncChannel.addEventListener('message', handleSync);

        return () => {
            window.removeEventListener('data-updated', handleDataUpdate);
            window.removeEventListener('storage', handleStorageChange);
            syncChannel.removeEventListener('message', handleSync);
            syncChannel.close();
            clearInterval(pollInterval);
        };
    }, []);

    useEffect(() => {
        filterProducts();
    }, [searchQuery, categoryFilter, products]);

    const loadProducts = async () => {
        try {
            setLoading(true);
            const data = await excelService.getProducts();
            setProducts(data);
        } catch (error) {
            console.error('Error loading products:', error);
            alert('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const filterProducts = () => {
        let filtered = products;

        if (categoryFilter !== 'All') {
            filtered = filtered.filter(p => p.Category === categoryFilter);
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(p =>
                p.ProductName?.toLowerCase().includes(query) ||
                p.ProductID?.toLowerCase().includes(query) ||
                p.Barcode?.toLowerCase().includes(query) ||
                p.BatchNumber?.toLowerCase().includes(query)
            );
        }

        setFilteredProducts(filtered);
    };

    const handleAddProduct = () => {
        setEditingProduct(null);
        setShowForm(true);
    };

    const handleEditProduct = (product) => {
        setEditingProduct(product);
        setShowForm(true);
    };

    const handleDeleteProduct = async (product) => {
        if (!authService.hasPermission('delete_product')) {
            alert('You do not have permission to delete products');
            return;
        }

        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await excelService.deleteProduct(product.id, product.Barcode);
                alert('Product deleted successfully');
                loadProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('Failed to delete product');
            }
        }
    };

    const handleFormClose = (shouldReload) => {
        setShowForm(false);
        setEditingProduct(null);
        if (shouldReload) {
            loadProducts();
        }
    };

    const getStockStatus = (stock) => {
        if (stock === 0) return { label: 'Out of Stock', class: 'badge-error' };
        if (stock <= 10) return { label: 'Low Stock', class: 'badge-warning' };
        return { label: 'In Stock', class: 'badge-success' };
    };

    const getExpiryStatus = (expiryDate) => {
        if (!expiryDate) return null;

        const today = new Date();
        const expiry = new Date(expiryDate);
        const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

        if (daysUntilExpiry < 0) return { label: 'Expired', class: 'badge-error' };
        if (daysUntilExpiry <= 30) return { label: `${daysUntilExpiry}d left`, class: 'badge-error' };
        if (daysUntilExpiry <= 60) return { label: `${daysUntilExpiry}d left`, class: 'badge-warning' };
        return null;
    };

    if (loading) {
        return (
            <div className="products-loading">
                <div className="spinner"></div>
                <p>Loading products...</p>
            </div>
        );
    }

    return (
        <div className="products-page">
            <div className="products-header">
                <div>
                    <h1>Product Management</h1>
                    <p>Manage your inventory and product catalog</p>
                </div>
                {authService.hasPermission('add_product') && (
                    <button className="btn btn-primary" onClick={handleAddProduct}>
                        <Plus size={20} />
                        Add Product
                    </button>
                )}
            </div>

            <div className="products-filters">
                <div className="search-box">
                    <Search size={20} />
                    <input
                        type="text"
                        className="input"
                        placeholder="Search by name, ID, barcode, or batch..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="category-filters">
                    {categories.map(category => (
                        <button
                            key={category}
                            className={`filter-btn ${categoryFilter === category ? 'active' : ''}`}
                            onClick={() => setCategoryFilter(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </div>

            <div className="products-table-container">
                {filteredProducts.length === 0 ? (
                    <div className="no-products">
                        <AlertCircle size={48} />
                        <p>No products found</p>
                        {authService.hasPermission('add_product') && (
                            <button className="btn btn-primary" onClick={handleAddProduct}>
                                Add Your First Product
                            </button>
                        )}
                    </div>
                ) : (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Product Name</th>
                                <th>Product ID</th>
                                <th>Barcode</th>
                                <th>Batch</th>
                                <th>Category</th>
                                <th>Stock</th>
                                <th>Cost Price</th>
                                <th>Selling Price</th>
                                <th>Expiry Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map((product, index) => {
                                const stockStatus = getStockStatus(product.Stock);
                                const expiryStatus = getExpiryStatus(product.ExpiryDate);

                                return (
                                    <tr key={index}>
                                        <td className="product-name">{product.ProductName}</td>
                                        <td>{product.ProductID}</td>
                                        <td>{product.Barcode}</td>
                                        <td>{product.BatchNumber}</td>
                                        <td>{product.Category}</td>
                                        <td>
                                            <span className={`badge ${stockStatus.class}`}>
                                                {product.Stock} - {stockStatus.label}
                                            </span>
                                        </td>
                                        <td>₹{Number(product.CostPrice || 0).toFixed(2)}</td>
                                        <td>₹{Number(product.SellingPrice || 0).toFixed(2)}</td>
                                        <td>
                                            {product.ExpiryDate ? (
                                                <div>
                                                    {new Date(product.ExpiryDate).toLocaleDateString('en-GB')}
                                                    {expiryStatus && (
                                                        <span className={`badge ${expiryStatus.class} ml-1`}>
                                                            {expiryStatus.label}
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                'N/A'
                                            )}
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                {authService.hasPermission('edit_product') && (
                                                    <button
                                                        className="btn-icon btn-icon-primary"
                                                        onClick={() => handleEditProduct(product)}
                                                        title="Edit"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                )}
                                                {authService.hasPermission('delete_product') && (
                                                    <button
                                                        className="btn-icon btn-icon-danger"
                                                        onClick={() => handleDeleteProduct(product)}
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {showForm && (
                <ProductForm
                    product={editingProduct}
                    onClose={handleFormClose}
                />
            )}
        </div>
    );
}

export default ProductList;
