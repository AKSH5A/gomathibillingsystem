import * as XLSX from 'xlsx';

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

// Check if running in Electron
const isElectron = () => {
    const isRenderer = typeof window !== 'undefined' && window.process && window.process.type === 'renderer';
    const hasElectronInUserAgent = typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().indexOf(' electron/') > -1;
    const isElectronEnv = isRenderer || hasElectronInUserAgent || !!(window && window.process && window.process.versions && window.process.versions.electron);
    return isElectronEnv;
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

class ExcelService {
    constructor() {
        console.log('ExcelService initialized');
        this.dbPath = null;
        this.ipcRenderer = getIpcRenderer();
        this.isElectronMode = !!this.ipcRenderer;
        console.log('ExcelService Mode:', this.isElectronMode ? 'ELECTRON' : 'BROWSER');

        if (this.isElectronMode) {
            this.initializePath();
        } else {
            // Browser mode - use localStorage
            this.initializeBrowserStorage();
        }

        this.syncChannel = new BroadcastChannel('gomathi_sync');
    }

    notifyDataChanged() {
        console.log('ExcelService: Notifying data change...');
        // Dispatch local event for components in same tab
        window.dispatchEvent(new CustomEvent('data-updated'));
        // Send message to other tabs
        if (this.syncChannel) {
            this.syncChannel.postMessage('data-updated');
        }
        // Force storage event for extreme reliability across tabs
        localStorage.setItem('gomathi_sync_time', Date.now().toString());
    }

    // MySQL Communication Methods (Merged from MySQLService)
    async isMySQLConfigured() {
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

    async mysqlQuery(sql, params = []) {
        console.log('ExcelService: mysqlQuery', sql, params);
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

    async mysqlExecute(sql, params = []) {
        console.log('ExcelService: mysqlExecute', sql, params);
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
                console.warn('ExcelService: Operation completed but 0 rows were affected.', { sql, params });
            }
        }
    }

    async initializePath() {
        if (this.ipcRenderer) {
            this.dbPath = await this.ipcRenderer.invoke('get-db-path');
        }
    }

    initializeBrowserStorage() {
        // Initialize browser storage with sample data if empty
        if (!localStorage.getItem('gomathi_products')) {
            // Load from template - this will be populated on first run
            localStorage.setItem('gomathi_products', JSON.stringify([]));
            localStorage.setItem('gomathi_invoices', JSON.stringify([]));
            localStorage.setItem('gomathi_users', JSON.stringify([
                { Username: 'admin', Password: 'admin123', Name: 'Administrator', Role: 'Admin' },
                { Username: 'cashier', Password: 'cashier123', Name: 'Cashier User', Role: 'Cashier' }
            ]));
        }
    }

    async getDbPath() {
        if (!this.isElectronMode) return null;

        if (!this.dbPath && this.ipcRenderer) {
            this.dbPath = await this.ipcRenderer.invoke('get-db-path');
        }
        return this.dbPath;
    }

    // Read Excel file (Electron mode) or localStorage (Browser mode)
    async readExcel() {
        if (!this.isElectronMode) {
            // Browser mode - return mock workbook structure
            return {
                Sheets: {
                    'Products': { _data: JSON.parse(localStorage.getItem('gomathi_products') || '[]') },
                    'Invoices': { _data: JSON.parse(localStorage.getItem('gomathi_invoices') || '[]') },
                    'Users': { _data: JSON.parse(localStorage.getItem('gomathi_users') || '[]') }
                }
            };
        }

        try {
            const fs = window.require('fs');
            const path = await this.getDbPath();

            if (!fs.existsSync(path)) {
                throw new Error('Database file not found. Please contact administrator.');
            }

            const fileBuffer = fs.readFileSync(path);
            const workbook = XLSX.read(fileBuffer, { type: 'buffer' });

            return workbook;
        } catch (error) {
            console.error('Error reading Excel:', error);
            throw error;
        }
    }

    // Write Excel file (Electron mode) or localStorage (Browser mode)
    async writeExcel(workbook) {
        if (!this.isElectronMode) {
            // Browser mode - save to localStorage
            if (workbook.Sheets['Products']) {
                localStorage.setItem('gomathi_products', JSON.stringify(workbook.Sheets['Products']._data || []));
            }
            if (workbook.Sheets['Invoices']) {
                localStorage.setItem('gomathi_invoices', JSON.stringify(workbook.Sheets['Invoices']._data || []));
            }
            if (workbook.Sheets['Users']) {
                localStorage.setItem('gomathi_users', JSON.stringify(workbook.Sheets['Users']._data || []));
            }
            return true;
        }

        try {
            const fs = window.require('fs');
            const path = await this.getDbPath();

            const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
            fs.writeFileSync(path, wbout);

            return true;
        } catch (error) {
            console.error('Error writing Excel:', error);
            throw error;
        }
    }

    // Get all products
    async getProducts() {
        try {
            const isMySQL = await this.isMySQLConfigured();
            console.log('ExcelService: getProducts - MySQL check:', isMySQL);
            if (isMySQL) {
                try {
                    const products = await this.mysqlQuery('SELECT * FROM products')
                        ;
                    console.log(`ExcelService: getProducts - Loaded ${products.length} products from MySQL`);
                    return products;
                } catch (mysqlError) {
                    console.error('ExcelService: MySQL fetch failed!', mysqlError);
                    alert('Database Error: Failed to fetch products from MySQL. Falling back to local/Excel mode.');
                }
            }

            if (!this.isElectronMode) {
                return JSON.parse(localStorage.getItem('gomathi_products') || '[]');
            }

            const workbook = await this.readExcel();
            const worksheet = workbook.Sheets['Products'];

            if (!worksheet) {
                return [];
            }

            const data = XLSX.utils.sheet_to_json(worksheet);
            return data;
        } catch (error) {
            console.error('Error getting products:', error);
            return [];
        }
    }

    // Add product
    async addProduct(product) {
        try {
            const isMySQL = await this.isMySQLConfigured();
            console.log('ExcelService: addProduct - MySQL check:', isMySQL);
            if (isMySQL) {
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
                await this.mysqlExecute(sql, params);
                this.notifyDataChanged();
                return true;
            }

            if (!this.isElectronMode) {
                const products = JSON.parse(localStorage.getItem('gomathi_products') || '[]');
                const duplicate = products.find(p => p.Barcode === product.Barcode);
                if (duplicate) {
                    throw new Error('Product with this barcode already exists');
                }
                products.push(product);
                localStorage.setItem('gomathi_products', JSON.stringify(products));
                this.notifyDataChanged();
                return true;
            }

            const workbook = await this.readExcel();
            let worksheet = workbook.Sheets['Products'];

            const existingData = worksheet ? XLSX.utils.sheet_to_json(worksheet) : [];

            const duplicate = existingData.find(p => p.Barcode === product.Barcode);
            if (duplicate) {
                throw new Error('Product with this barcode already exists');
            }

            existingData.push(product);

            const newWorksheet = XLSX.utils.json_to_sheet(existingData);
            workbook.Sheets['Products'] = newWorksheet;

            await this.writeExcel(workbook);
            this.notifyDataChanged();
            return true;
        } catch (error) {
            console.error('Error adding product:', error);
            throw error;
        }
    }

    // Update product
    async updateProduct(id, updatedProduct) {
        try {
            const isMySQL = await this.isMySQLConfigured();
            console.log('ExcelService: updateProduct - MySQL check:', isMySQL);
            if (isMySQL) {
                // Ensure ExpiryDate is formatted for MySQL if it exists
                if (updatedProduct.ExpiryDate) {
                    updatedProduct.ExpiryDate = formatDateForMySQL(updatedProduct.ExpiryDate);
                }

                // Create a copy and remove identifier fields from SET clause
                const data = { ...updatedProduct };
                delete data.id;

                const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
                const params = [...Object.values(data)];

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

                await this.mysqlExecute(sql, params);
                this.notifyDataChanged();
                return true;
            }

            if (!this.isElectronMode) {
                const products = JSON.parse(localStorage.getItem('gomathi_products') || '[]');
                const index = products.findIndex(p => p.Barcode === updatedProduct.Barcode);
                if (index === -1) {
                    throw new Error('Product not found');
                }
                products[index] = { ...products[index], ...updatedProduct };
                localStorage.setItem('gomathi_products', JSON.stringify(products));
                this.notifyDataChanged();
                return true;
            }

            const workbook = await this.readExcel();
            const worksheet = workbook.Sheets['Products'];

            if (!worksheet) {
                throw new Error('Products sheet not found');
            }

            const data = XLSX.utils.sheet_to_json(worksheet);
            const index = data.findIndex(p => p.Barcode === updatedProduct.Barcode);

            if (index === -1) {
                throw new Error('Product not found');
            }

            data[index] = { ...data[index], ...updatedProduct };

            const newWorksheet = XLSX.utils.json_to_sheet(data);
            workbook.Sheets['Products'] = newWorksheet;

            await this.writeExcel(workbook);
            this.notifyDataChanged();
            return true;
        } catch (error) {
            console.error('Error updating product:', error);
            throw error;
        }
    }

    // Delete product
    async deleteProduct(id, barcode) {
        try {
            const isMySQL = await this.isMySQLConfigured();
            if (isMySQL) {
                if (id) {
                    await this.mysqlExecute('DELETE FROM products WHERE id = ?', [id]);
                } else if (barcode) {
                    await this.mysqlExecute('DELETE FROM products WHERE Barcode = ?', [barcode]);
                } else {
                    throw new Error('No identifier provided for deletion');
                }
                this.notifyDataChanged();
                return true;
            }

            if (!this.isElectronMode) {
                const products = JSON.parse(localStorage.getItem('gomathi_products') || '[]');
                const filtered = products.filter(p => p.Barcode !== barcode);
                localStorage.setItem('gomathi_products', JSON.stringify(filtered));
                this.notifyDataChanged();
                return true;
            }

            const workbook = await this.readExcel();
            const worksheet = workbook.Sheets['Products'];

            if (!worksheet) {
                throw new Error('Products sheet not found');
            }

            const data = XLSX.utils.sheet_to_json(worksheet);
            const filteredData = data.filter(p => p.Barcode !== barcode);

            const newWorksheet = XLSX.utils.json_to_sheet(filteredData);
            workbook.Sheets['Products'] = newWorksheet;

            await this.writeExcel(workbook);
            this.notifyDataChanged();
            return true;
        } catch (error) {
            console.error('Error deleting product:', error);
            throw error;
        }
    }

    // Get all invoices
    async getInvoices() {
        try {
            const isMySQL = await this.isMySQLConfigured();
            if (isMySQL) {
                return await this.mysqlQuery('SELECT * FROM invoices ORDER BY Date DESC')
                    ;
            }

            if (!this.isElectronMode) {
                const invoices = JSON.parse(localStorage.getItem('gomathi_invoices') || '[]');
                return invoices.sort((a, b) => new Date(b.Date) - new Date(a.Date));
            }

            const workbook = await this.readExcel();
            const worksheet = workbook.Sheets['Invoices'];

            if (!worksheet) {
                return [];
            }

            const data = XLSX.utils.sheet_to_json(worksheet);
            return data.sort((a, b) => new Date(b.Date) - new Date(a.Date));
        } catch (error) {
            console.error('Error getting invoices:', error);
            return [];
        }
    }

    // Get customer name by mobile number
    async getCustomerByMobile(mobile) {
        if (!mobile || mobile.length < 5) return null;
        try {
            const isMySQL = await this.isMySQLConfigured();
            if (isMySQL) {
                const results = await this.mysqlQuery(
                    'SELECT CustomerName FROM invoices WHERE CustomerMobile = ? ORDER BY Date DESC LIMIT 1',
                    [mobile]
                );
                return results.length > 0 ? results[0].CustomerName : null;
            }

            const invoices = await this.getInvoices();
            const invoice = invoices.find(inv => inv.CustomerMobile === mobile);
            return invoice ? invoice.CustomerName : null;
        } catch (error) {
            console.error('Error looking up customer:', error);
            return null;
        }
    }

    // Get items for a specific invoice
    async getInvoiceItems(invoiceNumber) {
        try {
            const isMySQL = await this.isMySQLConfigured();
            if (isMySQL) {
                return await this.mysqlQuery('SELECT * FROM invoice_items WHERE InvoiceNumber = ?', [invoiceNumber])
                    ;
            }

            if (!this.isElectronMode) {
                const invoices = JSON.parse(localStorage.getItem('gomathi_invoices') || '[]');
                const invoice = invoices.find(inv => inv.InvoiceNumber === invoiceNumber);
                return invoice ? invoice.Items || [] : [];
            }

            const workbook = await this.readExcel();
            const worksheet = workbook.Sheets['Invoices'];
            if (!worksheet) return [];

            const invoices = XLSX.utils.sheet_to_json(worksheet);
            const invoice = invoices.find(inv => inv.InvoiceNumber === invoiceNumber);
            return invoice ? (typeof invoice.Items === 'string' ? JSON.parse(invoice.Items) : invoice.Items) || [] : [];
        } catch (error) {
            console.error('Error getting invoice items:', error);
            return [];
        }
    }

    // Add invoice
    async addInvoice(invoice) {
        try {
            const isMySQL = await this.isMySQLConfigured();
            if (isMySQL) {
                const sql = `INSERT INTO invoices (InvoiceNumber, Date, CustomerName, CustomerMobile, DoctorName, Subtotal, Discount, GST, GSTRate, RoundOff, GrandTotal) 
                             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
                const params = [
                    invoice.InvoiceNumber, formatDateTimeForMySQL(invoice.Date), invoice.CustomerName,
                    invoice.CustomerMobile, invoice.DoctorName, invoice.Subtotal,
                    invoice.Discount, invoice.GST, invoice.GSTRate,
                    invoice.RoundOff, invoice.GrandTotal
                ];

                await this.mysqlExecute(sql, params);

                // Add invoice items
                if (invoice.Items && invoice.Items.length > 0) {
                    for (const item of invoice.Items) {
                        const itemSql = `INSERT INTO invoice_items (InvoiceNumber, Barcode, ProductName, Quantity, Price, Subtotal) 
                                         VALUES (?, ?, ?, ?, ?, ?)`;
                        const itemParams = [
                            invoice.InvoiceNumber, item.Barcode, item.ProductName,
                            item.quantity, item.SellingPrice, item.subtotal
                        ];
                        await this.mysqlExecute(itemSql, itemParams);
                    }
                }
                this.notifyDataChanged();
                return true;
            }
            if (!this.isElectronMode) {
                const invoices = JSON.parse(localStorage.getItem('gomathi_invoices') || '[]');
                invoices.push(invoice);
                localStorage.setItem('gomathi_invoices', JSON.stringify(invoices));
                this.notifyDataChanged();
                return true;
            }

            const workbook = await this.readExcel();
            let worksheet = workbook.Sheets['Invoices'];

            const existingData = worksheet ? XLSX.utils.sheet_to_json(worksheet) : [];
            existingData.push(invoice);

            const newWorksheet = XLSX.utils.json_to_sheet(existingData);
            workbook.Sheets['Invoices'] = newWorksheet;

            await this.writeExcel(workbook);
            this.notifyDataChanged();
            return true;
        } catch (error) {
            console.error('Error adding invoice:', error);
            throw error;
        }
    }

    // Get users
    async getUsers() {
        try {
            const isMySQL = await this.isMySQLConfigured();
            if (isMySQL) {
                return await this.mysqlQuery('SELECT * FROM users')
                    ;
            }

            if (!this.isElectronMode) {
                return JSON.parse(localStorage.getItem('gomathi_users') || '[]');
            }

            const workbook = await this.readExcel();
            const worksheet = workbook.Sheets['Users'];

            if (!worksheet) {
                return [];
            }

            const data = XLSX.utils.sheet_to_json(worksheet);
            return data;
        } catch (error) {
            console.error('Error getting users:', error);
            return [];
        }
    }

    // Get next invoice number
    async getNextInvoiceNumber() {
        try {
            const isMySQL = await this.isMySQLConfigured();
            if (isMySQL) {
                return await this.mysqlQuery('SELECT InvoiceNumber FROM invoices ORDER BY InvoiceNumber DESC LIMIT 1')
                    ;
            }

            const invoices = await this.getInvoices();

            if (invoices.length === 0) {
                return 'INV-0001';
            }

            const lastInvoice = invoices[invoices.length - 1];
            const lastNumber = parseInt(lastInvoice.InvoiceNumber.split('-')[1]);
            const nextNumber = (lastNumber + 1).toString().padStart(4, '0');

            return `INV-${nextNumber}`;
        } catch (error) {
            console.error('Error getting next invoice number:', error);
            return 'INV-0001';
        }
    }

    // Reduce stock
    async reduceStock(barcode, quantity) {
        try {
            const isMySQL = await this.isMySQLConfigured();
            if (isMySQL) {
                const result = await this.mysqlExecute('UPDATE products SET Stock = Stock - ? WHERE Barcode = ?', [quantity, barcode]);
                this.notifyDataChanged();
                return result;
            }

            if (!this.isElectronMode) {
                const products = JSON.parse(localStorage.getItem('gomathi_products') || '[]');
                const product = products.find(p => p.Barcode === barcode);

                if (!product) {
                    throw new Error('Product not found');
                }

                if (product.Stock < quantity) {
                    throw new Error('Insufficient stock');
                }

                product.Stock -= quantity;
                localStorage.setItem('gomathi_products', JSON.stringify(products));
                this.notifyDataChanged();
                return true;
            }

            const workbook = await this.readExcel();
            const worksheet = workbook.Sheets['Products'];

            if (!worksheet) {
                throw new Error('Products sheet not found');
            }

            const data = XLSX.utils.sheet_to_json(worksheet);
            const product = data.find(p => p.Barcode === barcode);

            if (!product) {
                throw new Error('Product not found');
            }

            if (product.Stock < quantity) {
                throw new Error('Insufficient stock');
            }

            product.Stock -= quantity;

            const newWorksheet = XLSX.utils.json_to_sheet(data);
            workbook.Sheets['Products'] = newWorksheet;

            await this.writeExcel(workbook);
            return true;
        } catch (error) {
            console.error('Error reducing stock:', error);
            throw error;
        }
    }

    // Inventory Management Methods (Merged from InventoryService)

    // Check low stock products
    async getLowStockProducts(threshold = 10) {
        try {
            const products = await this.getProducts();
            return products.filter(p => p.Stock <= threshold && p.Stock > 0);
        } catch (error) {
            console.error('Error getting low stock products:', error);
            return [];
        }
    }

    // Check out of stock products
    async getOutOfStockProducts() {
        try {
            const products = await this.getProducts();
            return products.filter(p => p.Stock === 0);
        } catch (error) {
            console.error('Error getting out of stock products:', error);
            return [];
        }
    }

    // Check expiring products
    async getExpiringProducts(daysThreshold = 90) {
        try {
            const products = await this.getProducts();
            const today = new Date();
            const thresholdDate = new Date();
            thresholdDate.setDate(today.getDate() + daysThreshold);

            return products.filter(p => {
                if (!p.ExpiryDate) return false;
                const expiryDate = new Date(p.ExpiryDate);
                return expiryDate <= thresholdDate && expiryDate >= today;
            }).map(p => ({
                ...p,
                daysUntilExpiry: Math.ceil((new Date(p.ExpiryDate) - today) / (1000 * 60 * 60 * 24)),
                urgency: this.getExpiryUrgency(p.ExpiryDate)
            }));
        } catch (error) {
            console.error('Error getting expiring products:', error);
            return [];
        }
    }

    // Check expired products
    async getExpiredProducts() {
        try {
            const products = await this.getProducts();
            const today = new Date();

            return products.filter(p => {
                if (!p.ExpiryDate) return false;
                const expiryDate = new Date(p.ExpiryDate);
                return expiryDate < today;
            });
        } catch (error) {
            console.error('Error getting expired products:', error);
            return [];
        }
    }

    // Get expiry urgency level
    getExpiryUrgency(expiryDate) {
        const today = new Date();
        const expiry = new Date(expiryDate);
        const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

        if (daysUntilExpiry < 0) return 'expired';
        if (daysUntilExpiry <= 30) return 'critical';
        if (daysUntilExpiry <= 60) return 'warning';
        if (daysUntilExpiry <= 90) return 'caution';
        return 'normal';
    }

    // Get inventory summary
    async getInventorySummary() {
        try {
            const products = await this.getProducts();
            const lowStock = await this.getLowStockProducts();
            const outOfStock = await this.getOutOfStockProducts();
            const expiring = await this.getExpiringProducts(90);
            const expired = await this.getExpiredProducts();

            const totalValue = products.reduce((sum, p) => sum + (p.Stock * p.CostPrice), 0);
            const totalSellingValue = products.reduce((sum, p) => sum + (p.Stock * p.SellingPrice), 0);

            return {
                totalProducts: products.length,
                totalStock: products.reduce((sum, p) => sum + p.Stock, 0),
                totalValue: totalValue.toFixed(2),
                totalSellingValue: totalSellingValue.toFixed(2),
                lowStockCount: lowStock.length,
                outOfStockCount: outOfStock.length,
                expiringCount: expiring.length,
                expiredCount: expired.length
            };
        } catch (error) {
            console.error('Error getting inventory summary:', error);
            return null;
        }
    }

    // Manual backup (Electron only)
    async backupNow() {
        if (!this.isElectronMode) {
            return { success: false, error: 'Backup is only available in desktop mode' };
        }

        try {
            const result = await this.ipcRenderer.invoke('backup-now');
            return result;
        } catch (error) {
            console.error('Error creating backup:', error);
            throw error;
        }
    }

    // Load products from template (for browser mode initialization)
    async loadSampleData() {
        if (!this.isElectronMode) {
            // Fetch and load the sample products
            try {
                const response = await fetch('/database/template.xlsx');
                const arrayBuffer = await response.arrayBuffer();
                const workbook = XLSX.read(arrayBuffer, { type: 'array' });

                const products = XLSX.utils.sheet_to_json(workbook.Sheets['Products']);
                const users = XLSX.utils.sheet_to_json(workbook.Sheets['Users']);

                localStorage.setItem('gomathi_products', JSON.stringify(products));
                localStorage.setItem('gomathi_users', JSON.stringify(users));
                localStorage.setItem('gomathi_invoices', JSON.stringify([]));

                return true;
            } catch (error) {
                console.error('Error loading sample data:', error);
                return false;
            }
        }
    }

    // Sync local data to MySQL (for records accidentally created in browser mode)
    async syncLocalDataToMySQL() {
        console.log('ExcelService: syncLocalDataToMySQL started');
        const results = { products: 0, invoices: 0, users: 0, errors: [] };

        try {
            // 1. Sync Products
            const localProducts = JSON.parse(localStorage.getItem('gomathi_products') || '[]');
            const dbProducts = await this.mysqlQuery('SELECT * FROM products');
            const dbBarcodes = new Set(dbProducts.map(p => p.Barcode));

            for (const product of localProducts) {
                if (!dbBarcodes.has(product.Barcode)) {
                    try {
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
                        await this.mysqlExecute(sql, params);
                        results.products++;
                    } catch (e) {
                        results.errors.push(`Product ${product.Barcode}: ${e.message}`);
                    }
                }
            }

            // 2. Sync Invoices
            const localInvoices = JSON.parse(localStorage.getItem('gomathi_invoices') || '[]');
            const dbInvoices = await this.mysqlQuery('SELECT * FROM invoices');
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

export default new ExcelService();


