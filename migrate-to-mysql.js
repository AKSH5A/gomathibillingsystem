const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

// Helper to format date for MySQL (YYYY-MM-DD) in local time
const formatDateForMySQL = (dateVal) => {
    if (!dateVal) return null;
    try {
        const date = new Date(dateVal);
        if (isNaN(date.getTime())) return null;

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    } catch (e) {
        return null;
    }
};

async function migrate() {
    let config;
    try {
        config = JSON.parse(fs.readFileSync(path.join(__dirname, 'mysql-config.json'), 'utf8'));
    } catch (error) {
        console.error('❌ Error reading mysql-config.json. Please create it first.');
        process.exit(1);
    }

    if (config.password === 'your_password_here') {
        console.error('❌ Please update mysql-config.json with your actual MySQL password.');
        process.exit(1);
    }

    console.log('🚀 Starting migration...');

    let connection;
    try {
        // Connect to server first to ensure DB exists
        const serverConn = await mysql.createConnection({
            host: config.host,
            user: config.user,
            password: config.password,
            family: 4
        });
        await serverConn.query(`CREATE DATABASE IF NOT EXISTS \`${config.database}\``);
        await serverConn.end();

        // Now connect specifically to the database
        connection = await mysql.createConnection({
            host: config.host,
            user: config.user,
            password: config.password,
            database: config.database,
            family: 4
        });
    } catch (error) {
        console.error('❌ Failed to connect to MySQL server:', error.message);
        process.exit(1);
    }

    try {
        // Drop existing tables for a clean migration
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('DROP TABLE IF EXISTS invoice_items');
        await connection.query('DROP TABLE IF EXISTS invoices');
        await connection.query('DROP TABLE IF EXISTS products');
        await connection.query('DROP TABLE IF EXISTS users');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        console.log('✅ Existing tables dropped');

        // Create Tables
        await connection.query(`
            CREATE TABLE users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                Username VARCHAR(50) UNIQUE,
                Password VARCHAR(255) NOT NULL,
                Name VARCHAR(100),
                Role VARCHAR(20)
            )
        `);

        await connection.query(`
            CREATE TABLE products (
                id INT AUTO_INCREMENT PRIMARY KEY,
                Barcode VARCHAR(50) UNIQUE,
                ProductName VARCHAR(255) NOT NULL,
                ProductID VARCHAR(50),
                BatchNumber VARCHAR(50),
                ExpiryDate DATE,
                Category VARCHAR(50),
                CostPrice DECIMAL(10, 2),
                SellingPrice DECIMAL(10, 2),
                Stock INT DEFAULT 0
            )
        `);

        await connection.query(`
            CREATE TABLE invoices (
                id INT AUTO_INCREMENT PRIMARY KEY,
                InvoiceNumber VARCHAR(20) UNIQUE,
                Date DATETIME,
                CustomerName VARCHAR(100),
                CustomerMobile VARCHAR(15),
                DoctorName VARCHAR(100),
                Subtotal DECIMAL(10, 2),
                Discount DECIMAL(10, 2),
                GST DECIMAL(10, 2),
                GSTRate DECIMAL(5, 2),
                RoundOff DECIMAL(5, 2),
                GrandTotal DECIMAL(10, 2)
            )
        `);

        await connection.query(`
            CREATE TABLE invoice_items (
                id INT AUTO_INCREMENT PRIMARY KEY,
                InvoiceNumber VARCHAR(20),
                Barcode VARCHAR(50),
                ProductName VARCHAR(255),
                Quantity INT,
                Price DECIMAL(10, 2),
                Subtotal DECIMAL(10, 2),
                FOREIGN KEY (InvoiceNumber) REFERENCES invoices(InvoiceNumber) ON DELETE CASCADE
            )
        `);

        console.log('✅ MySQL tables created');

        // Migrate Data from Excel
        const excelPath = path.join(__dirname, 'database', 'template.xlsx');
        if (fs.existsSync(excelPath)) {
            console.log('Reading data from Excel:', excelPath);
            const workbook = XLSX.readFile(excelPath);

            // Users
            if (workbook.Sheets['Users']) {
                const users = XLSX.utils.sheet_to_json(workbook.Sheets['Users']);
                for (const user of users) {
                    await connection.execute(
                        'INSERT IGNORE INTO users (Username, Password, Name, Role) VALUES (?, ?, ?, ?)',
                        [user.Username, user.Password, user.Name, user.Role]
                    );
                }
                console.log(`✅ Migrated ${users.length} users`);
            }

            // Products
            if (workbook.Sheets['Products']) {
                const products = XLSX.utils.sheet_to_json(workbook.Sheets['Products']);
                let migratedCount = 0;
                const barcodeCounts = {}; // Track occurrences for uniqueness

                for (const p of products) {
                    if (!p.Barcode || p.Barcode === '') continue;

                    // Make barcode unique if it's a duplicate
                    let finalBarcode = String(p.Barcode);
                    if (barcodeCounts[finalBarcode]) {
                        barcodeCounts[finalBarcode]++;
                        finalBarcode = `${finalBarcode}-${barcodeCounts[finalBarcode]}`;
                    } else {
                        barcodeCounts[finalBarcode] = 1;
                    }

                    const expiry = formatDateForMySQL(p.ExpiryDate);
                    try {
                        await connection.execute(
                            'INSERT INTO products (Barcode, ProductName, ProductID, BatchNumber, ExpiryDate, Category, CostPrice, SellingPrice, Stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                            [finalBarcode, p.ProductName, p.ProductID, p.BatchNumber, expiry, p.Category, p.CostPrice || 0, p.SellingPrice || 0, p.Stock || 0]
                        );
                        migratedCount++;
                    } catch (e) {
                        console.error(`Failed to migrate product ${finalBarcode}:`, e.message);
                    }
                }
                console.log(`✅ Migrated ${migratedCount} products (Total rows from Excel)`);
            }

            // Invoices
            if (workbook.Sheets['Invoices']) {
                const invoices = XLSX.utils.sheet_to_json(workbook.Sheets['Invoices']);
                for (const inv of invoices) {
                    const date = inv.Date ? new Date(inv.Date).toISOString().slice(0, 19).replace('T', ' ') : null;
                    await connection.execute(
                        'INSERT IGNORE INTO invoices (InvoiceNumber, Date, CustomerName, CustomerMobile, DoctorName, Subtotal, Discount, GST, GSTRate, RoundOff, GrandTotal) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                        [inv.InvoiceNumber, date, inv.CustomerName, inv.CustomerMobile, inv.DoctorName, inv.Subtotal, inv.Discount, inv.GST, inv.GSTRate, inv.RoundOff, inv.GrandTotal]
                    );
                }
                console.log(`✅ Migrated ${invoices.length} invoices`);
            }
        }

        console.log('🎉 Migration finished successfully!');
    } catch (error) {
        console.error('❌ Migration failed:', error);
    } finally {
        await connection.end();
    }
}

migrate();
