# Gomathi Surgicals Billing System

Professional Desktop Billing Software for Medical & Surgical Stores

## 🎯 Features

- **Product Management**: Add, edit, delete products with barcode support
- **Inventory Control**: Low stock alerts, expiry tracking, automatic stock reduction
- **Billing System**: Barcode scanner support, GST calculation, discount management
- **Invoice Generation**: Professional printable invoices with company branding
- **Reports**: Sales reports, inventory reports, Excel export
- **User Authentication**: Admin and Cashier roles with permissions
- **Dark Mode**: Toggle between light and dark themes
- **Excel Database**: Local Excel-based storage for easy data management

## 🚀 Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation Steps

1. **Install Dependencies**
   ```bash
   cd "d:\Gomathi surgicals"
   npm install
   ```

2. **Create Database Directory**
   ```bash
   mkdir database
   ```

3. **Create Excel Database Template**
   - The template will be automatically created on first run
   - Or manually create `database/template.xlsx` with three sheets:
     - **Products**: ProductName, ProductID, Barcode, BatchNumber, ExpiryDate, Category, CostPrice, SellingPrice, Stock
     - **Invoices**: InvoiceNumber, Date, CustomerName, CustomerMobile, DoctorName, Subtotal, Discount, GST, GSTRate, RoundOff, GrandTotal
     - **Users**: Username, Password, Name, Role

## 💻 Development

### Run in Development Mode

```bash
npm run dev
```

This will:
- Start React development server on http://localhost:3000
- Launch Electron window automatically
- Enable hot reload for development

### Default Login Credentials

**Admin Account:**
- Username: `admin`
- Password: `admin123`

**Cashier Account:**
- Username: `cashier`
- Password: `cashier123`

## 📦 Building for Production

### Build Windows Executable

```bash
npm run build
npm run dist
```

The `.exe` file will be created in the `dist` folder.

### Installation on Target Machine

1. Copy the `.exe` file to the target Windows machine
2. Run the installer
3. The application will create its database in:
   ```
   C:\Users\[Username]\AppData\Roaming\gomathi-surgicals-billing\database\
   ```

## 📊 Using the Application

### Product Management

1. Navigate to **Products** page
2. Click **Add Product** button
3. Fill in product details:
   - Product Name (required)
   - Barcode (required, unique)
   - Category, Batch Number, Expiry Date
   - Cost Price, Selling Price, Stock Quantity
4. Click **Add Product** to save

### Billing Process

1. Navigate to **Billing** page
2. Add products by:
   - Scanning barcode with USB scanner
   - Searching by name/barcode and clicking
   - Manually entering barcode
3. Adjust quantities as needed
4. Enter customer details (optional)
5. Apply GST and discounts if needed
6. Click **Generate Invoice**
7. Print or save the invoice

### Reports

1. Navigate to **Reports** page
2. Select report type:
   - Sales Report (with date range)
   - Low Stock Report
   - Expiring Products
   - Expired Products
3. Click **Generate Report**
4. Export to Excel if needed

## ⌨️ Keyboard Shortcuts

- `F1` - Go to Billing
- `F2` - Go to Products
- `F3` - Go to Reports
- `Ctrl + P` - Print Invoice (when invoice is open)

## 🔧 Configuration

### Barcode Scanner Setup

The application works with standard USB barcode scanners that emulate keyboard input. No special configuration needed.

### Database Backup

- Automatic backups are created every 24 hours
- Manual backup: Go to Settings → Create Backup Now
- Backups are stored in: `AppData\Roaming\gomathi-surgicals-billing\backups\`

## 📁 Project Structure

```
gomathi-surgicals-billing/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   ├── Billing/
│   │   ├── Dashboard/
│   │   ├── Layout/
│   │   ├── Products/
│   │   ├── Reports/
│   │   └── Settings/
│   ├── services/
│   │   ├── excelService.js
│   │   ├── inventoryService.js
│   │   └── authService.js
│   ├── styles/
│   │   └── theme.css
│   ├── App.js
│   └── index.js
├── database/
│   └── template.xlsx
├── electron.js
└── package.json
```

## 🛠️ Troubleshooting

### Database Not Found Error

- Ensure the database folder exists
- Check that template.xlsx is present
- Restart the application

### Barcode Scanner Not Working

- Verify scanner is in keyboard emulation mode
- Test scanner in a text editor first
- Ensure scanner is configured to send Enter after barcode

### Excel File Locked

- Close the application
- Ensure no other program has the Excel file open
- Restart the application

## 📝 License

This software is proprietary to Gomathi Surgicals.

## 🤝 Support

For support and queries, contact:
- Email: support@gomathisurgicals.com
- Phone: +91 98765 43210
