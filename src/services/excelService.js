import * as XLSX from 'xlsx';
import mysqlService from './mysqlService';

console.log('excelService.js loaded');

// Check if running in Electron
const isElectron = () => {
    const isRenderer = typeof window !== 'undefined' && window.process && window.process.type === 'renderer';
    const hasElectronInUserAgent = typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().indexOf(' electron/') > -1;
    const isElectronEnv = isRenderer || hasElectronInUserAgent || !!(window && window.process && window.process.versions && window.process.versions.electron);
    console.log('Environment Probe:', { isRenderer, hasElectronInUserAgent, isElectronEnv });
    return isElectronEnv;
};

// Get ipcRenderer only if in Electron
const getIpcRenderer = () => {
    if (isElectron() && window.require) {
        const { ipcRenderer } = window.require('electron');
        return ipcRenderer;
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
            const isMySQL = await mysqlService.isConfigured();
            console.log('ExcelService: getProducts - MySQL check:', isMySQL);
            if (isMySQL) {
                try {
                    const products = await mysqlService.getProducts();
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
            const isMySQL = await mysqlService.isConfigured();
            console.log('ExcelService: addProduct - MySQL check:', isMySQL);
            if (isMySQL) {
                return await mysqlService.addProduct(product);
            }

            if (!this.isElectronMode) {
                const products = JSON.parse(localStorage.getItem('gomathi_products') || '[]');
                const duplicate = products.find(p => p.Barcode === product.Barcode);
                if (duplicate) {
                    throw new Error('Product with this barcode already exists');
                }
                products.push(product);
                localStorage.setItem('gomathi_products', JSON.stringify(products));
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
            return true;
        } catch (error) {
            console.error('Error adding product:', error);
            throw error;
        }
    }

    // Update product
    async updateProduct(id, updatedProduct) {
        try {
            const isMySQL = await mysqlService.isConfigured();
            console.log('ExcelService: updateProduct - MySQL check:', isMySQL);
            if (isMySQL) {
                return await mysqlService.updateProduct(id, updatedProduct);
            }

            if (!this.isElectronMode) {
                const products = JSON.parse(localStorage.getItem('gomathi_products') || '[]');
                const index = products.findIndex(p => p.Barcode === updatedProduct.Barcode);
                if (index === -1) {
                    throw new Error('Product not found');
                }
                products[index] = { ...products[index], ...updatedProduct };
                localStorage.setItem('gomathi_products', JSON.stringify(products));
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
            return true;
        } catch (error) {
            console.error('Error updating product:', error);
            throw error;
        }
    }

    // Delete product
    async deleteProduct(id, barcode) {
        try {
            const isMySQL = await mysqlService.isConfigured();
            if (isMySQL) {
                return await mysqlService.deleteProduct(id, barcode);
            }

            if (!this.isElectronMode) {
                const products = JSON.parse(localStorage.getItem('gomathi_products') || '[]');
                const filtered = products.filter(p => p.Barcode !== barcode);
                localStorage.setItem('gomathi_products', JSON.stringify(filtered));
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
            return true;
        } catch (error) {
            console.error('Error deleting product:', error);
            throw error;
        }
    }

    // Get all invoices
    async getInvoices() {
        try {
            const isMySQL = await mysqlService.isConfigured();
            if (isMySQL) {
                return await mysqlService.getInvoices();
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

    // Get items for a specific invoice
    async getInvoiceItems(invoiceNumber) {
        try {
            const isMySQL = await mysqlService.isConfigured();
            if (isMySQL) {
                return await mysqlService.getInvoiceItems(invoiceNumber);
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
            const isMySQL = await mysqlService.isConfigured();
            if (isMySQL) {
                return await mysqlService.addInvoice(invoice);
            }

            if (!this.isElectronMode) {
                const invoices = JSON.parse(localStorage.getItem('gomathi_invoices') || '[]');
                invoices.push(invoice);
                localStorage.setItem('gomathi_invoices', JSON.stringify(invoices));
                return true;
            }

            const workbook = await this.readExcel();
            let worksheet = workbook.Sheets['Invoices'];

            const existingData = worksheet ? XLSX.utils.sheet_to_json(worksheet) : [];
            existingData.push(invoice);

            const newWorksheet = XLSX.utils.json_to_sheet(existingData);
            workbook.Sheets['Invoices'] = newWorksheet;

            await this.writeExcel(workbook);
            return true;
        } catch (error) {
            console.error('Error adding invoice:', error);
            throw error;
        }
    }

    // Get users
    async getUsers() {
        try {
            const isMySQL = await mysqlService.isConfigured();
            if (isMySQL) {
                return await mysqlService.getUsers();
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
            const isMySQL = await mysqlService.isConfigured();
            if (isMySQL) {
                return await mysqlService.getNextInvoiceNumber();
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
            const isMySQL = await mysqlService.isConfigured();
            if (isMySQL) {
                return await mysqlService.reduceStock(barcode, quantity);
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
        return true;
    }
}

export default new ExcelService();


