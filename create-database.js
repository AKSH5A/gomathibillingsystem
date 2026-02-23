const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

// Ensure database directory exists
const dbDir = path.join(__dirname, 'database');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Check if template already exists
const templatePath = path.join(dbDir, 'template.xlsx');
if (fs.existsSync(templatePath)) {
    console.log('✅ Database template already exists');
    process.exit(0);
}

// Create new workbook
const workbook = XLSX.utils.book_new();

// Create Users sheet
const users = [
    { Username: 'admin', Password: 'admin123', Name: 'Administrator', Role: 'Admin' },
    { Username: 'cashier', Password: 'cashier123', Name: 'Cashier', Role: 'Cashier' }
];
const usersSheet = XLSX.utils.json_to_sheet(users);
XLSX.utils.book_append_sheet(workbook, usersSheet, 'Users');

// Create empty Products sheet (will be populated by add-aurum-products.js)
const productsSheet = XLSX.utils.json_to_sheet([]);
XLSX.utils.book_append_sheet(workbook, productsSheet, 'Products');

// Create empty Invoices sheet
const invoicesSheet = XLSX.utils.json_to_sheet([]);
XLSX.utils.book_append_sheet(workbook, invoicesSheet, 'Invoices');

// Write workbook
XLSX.writeFile(workbook, templatePath);

console.log('✅ Database template created successfully');
console.log('📁 Location:', templatePath);
