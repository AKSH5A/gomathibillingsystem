# Setup Guide for Gomathi Surgicals Billing System

## For End Users (Non-Technical)

### First Time Installation

1. **Install the Application**
   - Double-click the `Gomathi-Surgicals-Billing-Setup.exe` file
   - Follow the installation wizard
   - Click "Finish" when installation is complete

2. **Launch the Application**
   - Double-click the desktop shortcut "Gomathi Surgicals Billing"
   - Or find it in Start Menu → Gomathi Surgicals

3. **First Login**
   - Username: `admin`
   - Password: `admin123`
   - Click "Login"

### Adding Your Products

#### Method 1: Add Products Manually

1. Click on **Products** in the sidebar
2. Click **Add Product** button
3. Fill in the form:
   - **Product Name**: Full name of the medicine/item
   - **Barcode**: Scan or type the barcode number
   - **Category**: Select from dropdown (Tablets/Syrups/Surgical Items/Equipment)
   - **Batch Number**: Batch number from package
   - **Expiry Date**: Click calendar and select date
   - **Cost Price**: What you paid for it
   - **Selling Price**: What you sell it for
   - **Stock**: How many units you have
4. Click **Add Product**

#### Method 2: Import from Excel (Bulk Import)

1. Open the sample Excel file: `database/template.xlsx`
2. In the "Products" sheet, add your products row by row
3. Save the file
4. Restart the application
5. Your products will be loaded automatically

### Daily Operations

#### Making a Sale

1. Click **Billing** in sidebar (or press F1)
2. Add products to cart:
   - **Scan barcode** with scanner
   - OR **Search** by typing product name
   - OR **Type barcode** manually and click Add
3. Adjust quantities using + and - buttons
4. Fill customer details (optional):
   - Customer Name
   - Mobile Number
   - Doctor Name
5. Apply GST if needed (select 5%, 12%, or 18%)
6. Apply discount if needed (% or flat amount)
7. Click **Generate Invoice**
8. Click **Print Invoice** to print
9. Click **Save & Complete** to save the sale

#### Viewing Reports

1. Click **Reports** in sidebar (or press F3)
2. Select report type:
   - **Sales Report**: See daily/monthly sales
   - **Low Stock Report**: Products running low
   - **Expiring Products**: Items expiring soon
3. For sales report, select date range
4. Click **Generate Report**
5. Click **Export to Excel** to save report

### Barcode Scanner Setup

1. **Connect Scanner**
   - Plug USB barcode scanner into computer
   - Wait for Windows to install drivers
   - Scanner should beep when ready

2. **Test Scanner**
   - Open Notepad
   - Scan a barcode
   - You should see numbers appear
   - If yes, scanner is ready!

3. **Use in Billing**
   - Go to Billing page
   - Click in the barcode input field
   - Scan any product barcode
   - Product will be added to cart automatically

### Important Tips

✅ **DO:**
- Backup your data regularly (Settings → Create Backup Now)
- Check expiry alerts on dashboard daily
- Monitor low stock items
- Close the application properly (Logout button)

❌ **DON'T:**
- Don't open the Excel database file while app is running
- Don't delete the database folder
- Don't share admin password with everyone

### Common Issues & Solutions

**Problem: "Database file not found"**
- Solution: Restart the application. It will create a new database.

**Problem: "Product already exists" when adding**
- Solution: Each barcode must be unique. Check if product already exists.

**Problem: Scanner not working**
- Solution: 
  1. Check USB connection
  2. Test in Notepad first
  3. Make sure cursor is in barcode input field

**Problem: Can't print invoice**
- Solution:
  1. Check printer is connected
  2. Check printer is turned on
  3. Try Print Preview first (Ctrl+P)

### Getting Help

If you need help:
1. Check this guide first
2. Check the README.md file
3. Contact support: +91 98765 43210

### Keyboard Shortcuts (Quick Reference)

- **F1** = Go to Billing
- **F2** = Go to Products  
- **F3** = Go to Reports
- **Ctrl+P** = Print (when invoice is open)

---

## For Developers

### Development Setup

1. **Clone/Extract Project**
   ```bash
   cd "d:\Gomathi surgicals"
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Build for Production**
   ```bash
   npm run build
   npm run dist
   ```

### Database Structure

The Excel database (`gomathi_surgicals.xlsx`) has three sheets:

**Products Sheet:**
- ProductName, ProductID, Barcode, BatchNumber, ExpiryDate
- Category, CostPrice, SellingPrice, Stock

**Invoices Sheet:**
- InvoiceNumber, Date, CustomerName, CustomerMobile, DoctorName
- Subtotal, Discount, GST, GSTRate, RoundOff, GrandTotal

**Users Sheet:**
- Username, Password, Name, Role

### Adding New Features

1. Create component in `src/components/`
2. Add route in `App.js`
3. Update navigation in `Sidebar.jsx`
4. Add permissions in `authService.js` if needed

### Customization

**Change Company Name:**
- Edit `InvoicePreview.jsx` - Update company header
- Edit `Login.jsx` - Update title
- Edit `Sidebar.jsx` - Update sidebar header

**Change Colors:**
- Edit `src/styles/theme.css`
- Modify CSS variables in `:root`

**Add New Product Categories:**
- Edit `ProductForm.jsx` - Update categories array
- Edit `ProductList.jsx` - Update categories array

### Building Installer

The `electron-builder` configuration in `package.json` creates:
- NSIS installer for Windows
- Portable executable
- Auto-updater support (if configured)

Output location: `dist/`

---

**Version:** 1.0.0  
**Last Updated:** February 2026
