console.log('mysqlService.js loaded');

// Check if running in Electron
const isElectron = () => {
    const isRenderer = typeof window !== 'undefined' && window.process && window.process.type === 'renderer';
    const hasElectronInUserAgent = typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().indexOf(' electron/') > -1;
    const isElectronEnv = isRenderer || hasElectronInUserAgent || !!(window && window.process && window.process.versions && window.process.versions.electron);
    return isElectronEnv;
};

// Helper to format date for MySQL (YYYY-MM-DD) in local time
const formatDateForMySQL = (dateStr) => {
    if (!dateStr) return null;
    try {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return null;

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    } catch (e) {
        return null;
    }
};

// Helper to format datetime for MySQL (YYYY-MM-DD HH:MM:SS) in local time
const formatDateTimeForMySQL = (dateStr) => {
    if (!dateStr) return null;
    try {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return null;

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } catch (e) {
        return null;
    }
};

// Get ipcRenderer only if in Electron
const getIpcRenderer = () => {
    if (isElectron() && window.require) {
        try {
            const { ipcRenderer } = window.require('electron');
            return ipcRenderer;
        } catch (e) {
            console.error('Failed to require ipcRenderer:', e);
            return null;
        }
    }
    return null;
};

class MySQLService {
    constructor() {
        console.log('MySQLService initialized');
        this.ipcRenderer = getIpcRenderer();
        this.isElectronMode = !!this.ipcRenderer;
        console.log('MySQLService Mode:', this.isElectronMode ? 'ELECTRON' : 'BROWSER');
    }

    async isConfigured() {
        if (this.isElectronMode) {
            return await this.ipcRenderer.invoke('mysql-is-configured');
        } else {
            try {
                const response = await fetch('http://localhost:5000/api/is-configured');
                return await response.json();
            } catch (e) {
                return false;
            }
        }
    }

    async query(sql, params = []) {
        console.log('MySQLService: query', sql, params);
        if (this.isElectronMode) {
            return await this.ipcRenderer.invoke('mysql-query', { sql, params });
        } else {
            const response = await fetch('http://localhost:5000/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sql, params })
            });
            if (!response.ok) throw new Error('Background server error');
            return await response.json();
        }
    }

    async execute(sql, params = []) {
        console.log('MySQLService: execute', sql, params);
        if (this.isElectronMode) {
            const result = await this.ipcRenderer.invoke('mysql-execute', { sql, params });
            this.verifyAffectedRows(sql, result, params);
            return result;
        } else {
            const response = await fetch('http://localhost:5000/api/execute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sql, params })
            });
            if (!response.ok) throw new Error('Background server error');
            const result = await response.json();
            this.verifyAffectedRows(sql, result, params);
            return result;
        }
    }

    verifyAffectedRows(sql, result, params) {
        if (sql.trim().toUpperCase().startsWith('UPDATE') || sql.trim().toUpperCase().startsWith('DELETE')) {
            if (result && result.affectedRows === 0) {
                console.warn('MySQLService: Operation completed but 0 rows were affected.', { sql, params });
            }
        }
    }

    // Get all products
    async getProducts() {
        console.log('MySQLService: getProducts');
        return await this.query('SELECT * FROM products');
    }

    // Add product
    async addProduct(product) {
        console.log('MySQLService: addProduct', product);
        const sql = `INSERT INTO products (Barcode, ProductName, ProductID, BatchNumber, ExpiryDate, Category, CostPrice, SellingPrice, Stock) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        const params = [
            product.Barcode,
            product.ProductName,
            product.ProductID || null,
            product.BatchNumber || null,
            formatDateForMySQL(product.ExpiryDate),
            product.Category || 'General',
            product.CostPrice || 0,
            product.SellingPrice || 0,
            product.Stock || 0
        ];
        return await this.execute(sql, params);
    }

    // Update product
    async updateProduct(id, updatedProduct) {
        console.log('MySQLService: updateProduct', { id, updatedProduct });
        const data = { ...updatedProduct };

        // Remove id and Barcode from SET clause if present
        // Barcode is usually the unique identifier we don't want to change
        delete data.id;

        if ('ExpiryDate' in data) {
            data.ExpiryDate = formatDateForMySQL(data.ExpiryDate);
        }

        const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
        const params = [...Object.values(data)];

        // Use id if available, otherwise fallback to Barcode
        let sql;
        if (id) {
            sql = `UPDATE products SET ${fields} WHERE id = ?`;
            params.push(id);
        } else if (updatedProduct.Barcode) {
            sql = `UPDATE products SET ${fields} WHERE Barcode = ?`;
            params.push(updatedProduct.Barcode);
        } else {
            throw new Error('No identifier provided for update');
        }

        const result = await this.execute(sql, params);
        if (result && result.affectedRows === 0) {
            console.error('MySQLService: Product update failed - no matching record found in MySQL.', { id, barcode: updatedProduct.Barcode });
            throw new Error('Product not found in MySQL database. Please verify the product exists.');
        }
        console.log(`Update result for ${id || updatedProduct.Barcode}:`, result);
        return result;
    }

    // Delete product
    async deleteProduct(id, barcode) {
        console.log('MySQLService: deleteProduct', { id, barcode });
        if (id) {
            return await this.execute('DELETE FROM products WHERE id = ?', [id]);
        } else if (barcode) {
            return await this.execute('DELETE FROM products WHERE Barcode = ?', [barcode]);
        }
        throw new Error('No identifier provided for deletion');
    }

    // Get all invoices
    async getInvoices() {
        console.log('MySQLService: getInvoices');
        return await this.query('SELECT * FROM invoices ORDER BY Date DESC');
    }

    // Add invoice
    async addInvoice(invoice) {
        console.log('MySQLService: addInvoice', invoice);
        const sql = `INSERT INTO invoices (InvoiceNumber, Date, CustomerName, CustomerMobile, DoctorName, Subtotal, Discount, GST, GSTRate, RoundOff, GrandTotal) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        const params = [
            invoice.InvoiceNumber, formatDateTimeForMySQL(invoice.Date), invoice.CustomerName,
            invoice.CustomerMobile, invoice.DoctorName, invoice.Subtotal,
            invoice.Discount, invoice.GST, invoice.GSTRate,
            invoice.RoundOff, invoice.GrandTotal
        ];

        await this.execute(sql, params);

        // Add invoice items
        if (invoice.Items && invoice.Items.length > 0) {
            for (const item of invoice.Items) {
                const itemSql = `INSERT INTO invoice_items (InvoiceNumber, Barcode, ProductName, Quantity, Price, Subtotal) 
                                 VALUES (?, ?, ?, ?, ?, ?)`;
                const itemParams = [
                    invoice.InvoiceNumber, item.Barcode, item.ProductName,
                    item.quantity, item.SellingPrice, item.subtotal
                ];
                await this.execute(itemSql, itemParams);
            }
        }
        return true;
    }

    // Get items for a specific invoice
    async getInvoiceItems(invoiceNumber) {
        console.log('MySQLService: getInvoiceItems', invoiceNumber);
        return await this.query('SELECT * FROM invoice_items WHERE InvoiceNumber = ?', [invoiceNumber]);
    }

    // Get users
    async getUsers() {
        console.log('MySQLService: getUsers');
        return await this.query('SELECT * FROM users');
    }

    // Get next invoice number
    async getNextInvoiceNumber() {
        console.log('MySQLService: getNextInvoiceNumber');
        const rows = await this.query('SELECT InvoiceNumber FROM invoices ORDER BY InvoiceNumber DESC LIMIT 1');
        if (rows.length === 0) return 'INV-0001';

        const lastInvoice = rows[0];
        const lastNumber = parseInt(lastInvoice.InvoiceNumber.split('-')[1]);
        const nextNumber = (lastNumber + 1).toString().padStart(4, '0');
        return `INV-${nextNumber}`;
    }

    // Reduce stock
    async reduceStock(barcode, quantity) {
        console.log('MySQLService: reduceStock', { barcode, quantity });
        const result = await this.execute('UPDATE products SET Stock = Stock - ? WHERE Barcode = ?', [quantity, barcode]);
        if (result && result.affectedRows === 0) {
            console.warn(`MySQLService: No stock reduced for barcode ${barcode}. Product might not exist.`);
        }
        return result;
    }

    // Sync local data to MySQL (for records accidentally created in browser mode)
    async syncLocalDataToMySQL() {
        console.log('MySQLService: syncLocalDataToMySQL started');
        const results = { products: 0, invoices: 0, users: 0, errors: [] };

        try {
            // 1. Sync Products
            const localProducts = JSON.parse(localStorage.getItem('gomathi_products') || '[]');
            const dbProducts = await this.getProducts();
            const dbBarcodes = new Set(dbProducts.map(p => p.Barcode));

            for (const product of localProducts) {
                if (!dbBarcodes.has(product.Barcode)) {
                    try {
                        await this.addProduct(product);
                        results.products++;
                    } catch (e) {
                        results.errors.push(`Product ${product.Barcode}: ${e.message}`);
                    }
                }
            }

            // 2. Sync Invoices
            const localInvoices = JSON.parse(localStorage.getItem('gomathi_invoices') || '[]');
            const dbInvoices = await this.getInvoices();
            const dbInvoiceNums = new Set(dbInvoices.map(i => i.InvoiceNumber));

            for (const invoice of localInvoices) {
                if (!dbInvoiceNums.has(invoice.InvoiceNumber)) {
                    try {
                        await this.addInvoice(invoice);
                        results.invoices++;
                    } catch (e) {
                        results.errors.push(`Invoice ${invoice.InvoiceNumber}: ${e.message}`);
                    }
                }
            }

            return results;
        } catch (error) {
            console.error('Sync failed:', error);
            throw error;
        }
    }
}

export default new MySQLService();
