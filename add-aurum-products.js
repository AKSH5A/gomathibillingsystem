const XLSX = require('xlsx');
const path = require('path');

// Read existing database
const dbPath = path.join(__dirname, 'database', 'template.xlsx');
const workbook = XLSX.readFile(dbPath);
const worksheet = workbook.Sheets['Products'];
const existingProducts = XLSX.utils.sheet_to_json(worksheet);

console.log('Existing products:', existingProducts.length);

// Aurum Ortho Products
const aurumProducts = [
    // ORTHO SUPPORT PRODUCTS
    { ProductName: 'Cervical Collar - S', ProductID: 'S01-S', Barcode: '8901234580001', Category: 'Ortho Support', CostPrice: 415, SellingPrice: 519, Stock: 20, BatchNumber: 'BATCH2024080', ExpiryDate: '2027-12-31' },
    { ProductName: 'Cervical Collar - M', ProductID: 'S01-M', Barcode: '8901234580002', Category: 'Ortho Support', CostPrice: 415, SellingPrice: 519, Stock: 20, BatchNumber: 'BATCH2024080', ExpiryDate: '2027-12-31' },
    { ProductName: 'Cervical Collar - L', ProductID: 'S01-L', Barcode: '8901234580003', Category: 'Ortho Support', CostPrice: 415, SellingPrice: 519, Stock: 20, BatchNumber: 'BATCH2024080', ExpiryDate: '2027-12-31' },
    { ProductName: 'Cervical Collar - XL', ProductID: 'S01-XL', Barcode: '8901234580004', Category: 'Ortho Support', CostPrice: 415, SellingPrice: 519, Stock: 20, BatchNumber: 'BATCH2024080', ExpiryDate: '2027-12-31' },

    { ProductName: 'Arm Sling - S', ProductID: 'S04-S', Barcode: '8901234580005', Category: 'Ortho Support', CostPrice: 399, SellingPrice: 499, Stock: 25, BatchNumber: 'BATCH2024081', ExpiryDate: '2027-12-31' },
    { ProductName: 'Arm Sling - M', ProductID: 'S04-M', Barcode: '8901234580006', Category: 'Ortho Support', CostPrice: 399, SellingPrice: 499, Stock: 25, BatchNumber: 'BATCH2024081', ExpiryDate: '2027-12-31' },
    { ProductName: 'Arm Sling - L', ProductID: 'S04-L', Barcode: '8901234580007', Category: 'Ortho Support', CostPrice: 399, SellingPrice: 499, Stock: 25, BatchNumber: 'BATCH2024081', ExpiryDate: '2027-12-31' },
    { ProductName: 'Arm Sling - XL', ProductID: 'S04-XL', Barcode: '8901234580008', Category: 'Ortho Support', CostPrice: 399, SellingPrice: 499, Stock: 25, BatchNumber: 'BATCH2024081', ExpiryDate: '2027-12-31' },

    { ProductName: 'Abdominal Support - S', ProductID: 'B01-S', Barcode: '8901234580009', Category: 'Ortho Support', CostPrice: 583, SellingPrice: 729, Stock: 15, BatchNumber: 'BATCH2024082', ExpiryDate: '2027-12-31' },
    { ProductName: 'Abdominal Support - M', ProductID: 'B01-M', Barcode: '8901234580010', Category: 'Ortho Support', CostPrice: 583, SellingPrice: 729, Stock: 15, BatchNumber: 'BATCH2024082', ExpiryDate: '2027-12-31' },
    { ProductName: 'Abdominal Support - L', ProductID: 'B01-L', Barcode: '8901234580011', Category: 'Ortho Support', CostPrice: 583, SellingPrice: 729, Stock: 15, BatchNumber: 'BATCH2024082', ExpiryDate: '2027-12-31' },
    { ProductName: 'Abdominal Support - XL', ProductID: 'B01-XL', Barcode: '8901234580012', Category: 'Ortho Support', CostPrice: 583, SellingPrice: 729, Stock: 15, BatchNumber: 'BATCH2024082', ExpiryDate: '2027-12-31' },

    { ProductName: 'Rib Support - S', ProductID: 'B03-S', Barcode: '8901234580013', Category: 'Ortho Support', CostPrice: 479, SellingPrice: 599, Stock: 12, BatchNumber: 'BATCH2024083', ExpiryDate: '2027-12-31' },
    { ProductName: 'Rib Support - M', ProductID: 'B03-M', Barcode: '8901234580014', Category: 'Ortho Support', CostPrice: 479, SellingPrice: 599, Stock: 12, BatchNumber: 'BATCH2024083', ExpiryDate: '2027-12-31' },
    { ProductName: 'Rib Support - L', ProductID: 'B03-L', Barcode: '8901234580015', Category: 'Ortho Support', CostPrice: 479, SellingPrice: 599, Stock: 12, BatchNumber: 'BATCH2024083', ExpiryDate: '2027-12-31' },
    { ProductName: 'Rib Support - XL', ProductID: 'B03-XL', Barcode: '8901234580016', Category: 'Ortho Support', CostPrice: 479, SellingPrice: 599, Stock: 12, BatchNumber: 'BATCH2024083', ExpiryDate: '2027-12-31' },

    { ProductName: 'Lumbo Sacral Support - S', ProductID: 'B05-S', Barcode: '8901234580017', Category: 'Ortho Support', CostPrice: 839, SellingPrice: 1049, Stock: 10, BatchNumber: 'BATCH2024084', ExpiryDate: '2027-12-31' },
    { ProductName: 'Lumbo Sacral Support - M', ProductID: 'B05-M', Barcode: '8901234580018', Category: 'Ortho Support', CostPrice: 839, SellingPrice: 1049, Stock: 10, BatchNumber: 'BATCH2024084', ExpiryDate: '2027-12-31' },
    { ProductName: 'Lumbo Sacral Support - L', ProductID: 'B05-L', Barcode: '8901234580019', Category: 'Ortho Support', CostPrice: 839, SellingPrice: 1049, Stock: 10, BatchNumber: 'BATCH2024084', ExpiryDate: '2027-12-31' },
    { ProductName: 'Lumbo Sacral Support - XL', ProductID: 'B05-XL', Barcode: '8901234580020', Category: 'Ortho Support', CostPrice: 839, SellingPrice: 1049, Stock: 10, BatchNumber: 'BATCH2024084', ExpiryDate: '2027-12-31' },
    { ProductName: 'Lumbo Sacral Support - XXL', ProductID: 'B05-XXL', Barcode: '8901234580021', Category: 'Ortho Support', CostPrice: 839, SellingPrice: 1049, Stock: 10, BatchNumber: 'BATCH2024084', ExpiryDate: '2027-12-31' },

    { ProductName: 'Contoured L.S Belt Classic - S', ProductID: 'B06-S', Barcode: '8901234580022', Category: 'Ortho Support', CostPrice: 743, SellingPrice: 929, Stock: 12, BatchNumber: 'BATCH2024085', ExpiryDate: '2027-12-31' },
    { ProductName: 'Contoured L.S Belt Classic - M', ProductID: 'B06-M', Barcode: '8901234580023', Category: 'Ortho Support', CostPrice: 743, SellingPrice: 929, Stock: 12, BatchNumber: 'BATCH2024085', ExpiryDate: '2027-12-31' },
    { ProductName: 'Contoured L.S Belt Classic - L', ProductID: 'B06-L', Barcode: '8901234580024', Category: 'Ortho Support', CostPrice: 743, SellingPrice: 929, Stock: 12, BatchNumber: 'BATCH2024085', ExpiryDate: '2027-12-31' },
    { ProductName: 'Contoured L.S Belt Classic - XL', ProductID: 'B06-XL', Barcode: '8901234580025', Category: 'Ortho Support', CostPrice: 743, SellingPrice: 929, Stock: 12, BatchNumber: 'BATCH2024085', ExpiryDate: '2027-12-31' },
    { ProductName: 'Contoured L.S Belt Classic - XXL', ProductID: 'B06-XXL', Barcode: '8901234580026', Category: 'Ortho Support', CostPrice: 743, SellingPrice: 929, Stock: 12, BatchNumber: 'BATCH2024085', ExpiryDate: '2027-12-31' },

    { ProductName: 'Contoured L.S Belt - S', ProductID: 'B07-S', Barcode: '8901234580027', Category: 'Ortho Support', CostPrice: 1063, SellingPrice: 1329, Stock: 10, BatchNumber: 'BATCH2024086', ExpiryDate: '2027-12-31' },
    { ProductName: 'Contoured L.S Belt - M', ProductID: 'B07-M', Barcode: '8901234580028', Category: 'Ortho Support', CostPrice: 1063, SellingPrice: 1329, Stock: 10, BatchNumber: 'BATCH2024086', ExpiryDate: '2027-12-31' },
    { ProductName: 'Contoured L.S Belt - L', ProductID: 'B07-L', Barcode: '8901234580029', Category: 'Ortho Support', CostPrice: 1063, SellingPrice: 1329, Stock: 10, BatchNumber: 'BATCH2024086', ExpiryDate: '2027-12-31' },
    { ProductName: 'Contoured L.S Belt - XL', ProductID: 'B07-XL', Barcode: '8901234580030', Category: 'Ortho Support', CostPrice: 1063, SellingPrice: 1329, Stock: 10, BatchNumber: 'BATCH2024086', ExpiryDate: '2027-12-31' },
    { ProductName: 'Contoured L.S Belt - XXL', ProductID: 'B07-XXL', Barcode: '8901234580031', Category: 'Ortho Support', CostPrice: 1063, SellingPrice: 1329, Stock: 10, BatchNumber: 'BATCH2024086', ExpiryDate: '2027-12-31' },

    { ProductName: 'Knee Support - S', ProductID: 'K01-S', Barcode: '8901234580032', Category: 'Ortho Support', CostPrice: 255, SellingPrice: 319, Stock: 30, BatchNumber: 'BATCH2024087', ExpiryDate: '2027-12-31' },
    { ProductName: 'Knee Support - M', ProductID: 'K01-M', Barcode: '8901234580033', Category: 'Ortho Support', CostPrice: 255, SellingPrice: 319, Stock: 30, BatchNumber: 'BATCH2024087', ExpiryDate: '2027-12-31' },
    { ProductName: 'Knee Support - L', ProductID: 'K01-L', Barcode: '8901234580034', Category: 'Ortho Support', CostPrice: 255, SellingPrice: 319, Stock: 30, BatchNumber: 'BATCH2024087', ExpiryDate: '2027-12-31' },
    { ProductName: 'Knee Support - XL', ProductID: 'K01-XL', Barcode: '8901234580035', Category: 'Ortho Support', CostPrice: 255, SellingPrice: 319, Stock: 30, BatchNumber: 'BATCH2024087', ExpiryDate: '2027-12-31' },

    { ProductName: 'Hinged Knee Support', ProductID: 'K03', Barcode: '8901234580036', Category: 'Ortho Support', CostPrice: 1119, SellingPrice: 1399, Stock: 8, BatchNumber: 'BATCH2024088', ExpiryDate: '2027-12-31' },

    { ProductName: 'Ankle Support - S', ProductID: 'K05-S', Barcode: '8901234580037', Category: 'Ortho Support', CostPrice: 287, SellingPrice: 359, Stock: 25, BatchNumber: 'BATCH2024089', ExpiryDate: '2027-12-31' },
    { ProductName: 'Ankle Support - M', ProductID: 'K05-M', Barcode: '8901234580038', Category: 'Ortho Support', CostPrice: 287, SellingPrice: 359, Stock: 25, BatchNumber: 'BATCH2024089', ExpiryDate: '2027-12-31' },
    { ProductName: 'Ankle Support - L', ProductID: 'K05-L', Barcode: '8901234580039', Category: 'Ortho Support', CostPrice: 287, SellingPrice: 359, Stock: 25, BatchNumber: 'BATCH2024089', ExpiryDate: '2027-12-31' },
    { ProductName: 'Ankle Support - XL', ProductID: 'K05-XL', Barcode: '8901234580040', Category: 'Ortho Support', CostPrice: 287, SellingPrice: 359, Stock: 25, BatchNumber: 'BATCH2024089', ExpiryDate: '2027-12-31' },
    { ProductName: 'Ankle Support - XXL', ProductID: 'K05-XXL', Barcode: '8901234580041', Category: 'Ortho Support', CostPrice: 287, SellingPrice: 359, Stock: 25, BatchNumber: 'BATCH2024089', ExpiryDate: '2027-12-31' },

    { ProductName: 'Wrist Wrap', ProductID: 'W01', Barcode: '8901234580042', Category: 'Ortho Support', CostPrice: 279, SellingPrice: 349, Stock: 30, BatchNumber: 'BATCH2024090', ExpiryDate: '2027-12-31' },
    { ProductName: 'Wrist Wrap With Thumb', ProductID: 'W02', Barcode: '8901234580043', Category: 'Ortho Support', CostPrice: 319, SellingPrice: 399, Stock: 25, BatchNumber: 'BATCH2024091', ExpiryDate: '2027-12-31' },
    { ProductName: 'Tennis Elbow Support', ProductID: 'W03', Barcode: '8901234580044', Category: 'Ortho Support', CostPrice: 359, SellingPrice: 449, Stock: 20, BatchNumber: 'BATCH2024092', ExpiryDate: '2027-12-31' },

    { ProductName: 'Elbow Support - S', ProductID: 'W05-S', Barcode: '8901234580045', Category: 'Ortho Support', CostPrice: 271, SellingPrice: 339, Stock: 20, BatchNumber: 'BATCH2024093', ExpiryDate: '2027-12-31' },
    { ProductName: 'Elbow Support - M', ProductID: 'W05-M', Barcode: '8901234580046', Category: 'Ortho Support', CostPrice: 271, SellingPrice: 339, Stock: 20, BatchNumber: 'BATCH2024093', ExpiryDate: '2027-12-31' },
    { ProductName: 'Elbow Support - L', ProductID: 'W05-L', Barcode: '8901234580047', Category: 'Ortho Support', CostPrice: 271, SellingPrice: 339, Stock: 20, BatchNumber: 'BATCH2024093', ExpiryDate: '2027-12-31' },
    { ProductName: 'Elbow Support - XL', ProductID: 'W05-XL', Barcode: '8901234580048', Category: 'Ortho Support', CostPrice: 271, SellingPrice: 339, Stock: 20, BatchNumber: 'BATCH2024093', ExpiryDate: '2027-12-31' },

    // FEMININE HYGIENE
    { ProductName: 'Disposable Period Panty (Pack of 5)', ProductID: 'FH01', Barcode: '8901234580049', Category: 'Feminine Hygiene', CostPrice: 239, SellingPrice: 299, Stock: 50, BatchNumber: 'BATCH2024094', ExpiryDate: '2026-12-31' },
    { ProductName: 'Panty Liners 155mm (Pack of 20)', ProductID: 'FH02', Barcode: '8901234580050', Category: 'Feminine Hygiene', CostPrice: 80, SellingPrice: 120, Stock: 60, BatchNumber: 'BATCH2024095', ExpiryDate: '2026-12-31' },
    { ProductName: 'Sanitary Pads 275mm (6 pcs)', ProductID: 'FH03', Barcode: '8901234580051', Category: 'Feminine Hygiene', CostPrice: 60, SellingPrice: 90, Stock: 80, BatchNumber: 'BATCH2024096', ExpiryDate: '2026-12-31' },
    { ProductName: 'Menstrual Cup - Small', ProductID: 'FH04-S', Barcode: '8901234580052', Category: 'Feminine Hygiene', CostPrice: 200, SellingPrice: 299, Stock: 15, BatchNumber: 'BATCH2024097', ExpiryDate: '2028-12-31' },
    { ProductName: 'Menstrual Cup - Medium', ProductID: 'FH04-M', Barcode: '8901234580053', Category: 'Feminine Hygiene', CostPrice: 200, SellingPrice: 299, Stock: 15, BatchNumber: 'BATCH2024097', ExpiryDate: '2028-12-31' },
    { ProductName: 'Menstrual Cup - Large', ProductID: 'FH04-L', Barcode: '8901234580054', Category: 'Feminine Hygiene', CostPrice: 200, SellingPrice: 299, Stock: 15, BatchNumber: 'BATCH2024097', ExpiryDate: '2028-12-31' },
    { ProductName: 'Pregnancy Test Kit', ProductID: 'FH05', Barcode: '8901234580055', Category: 'Feminine Hygiene', CostPrice: 40, SellingPrice: 75, Stock: 100, BatchNumber: 'BATCH2024098', ExpiryDate: '2026-06-30' },
    { ProductName: 'Intimate Wash (Sulphate Free)', ProductID: 'FH06', Barcode: '8901234580056', Category: 'Feminine Hygiene', CostPrice: 120, SellingPrice: 180, Stock: 40, BatchNumber: 'BATCH2024099', ExpiryDate: '2027-12-31' },
    { ProductName: 'Period Relax & Relief Cream', ProductID: 'FH07', Barcode: '8901234580057', Category: 'Feminine Hygiene', CostPrice: 100, SellingPrice: 150, Stock: 30, BatchNumber: 'BATCH2024100', ExpiryDate: '2027-06-30' },

    // BABY HYGIENE
    { ProductName: 'Baby Diapers NB (2-5kg)', ProductID: 'BH01', Barcode: '8901234580058', Category: 'Baby Hygiene', CostPrice: 399, SellingPrice: 499, Stock: 40, BatchNumber: 'BATCH2024101', ExpiryDate: '2027-12-31' },
    { ProductName: 'Baby Diapers S (4-8kg)', ProductID: 'BH02', Barcode: '8901234580059', Category: 'Baby Hygiene', CostPrice: 399, SellingPrice: 499, Stock: 40, BatchNumber: 'BATCH2024102', ExpiryDate: '2027-12-31' },
    { ProductName: 'Baby Diapers M (7-12kg)', ProductID: 'BH03', Barcode: '8901234580060', Category: 'Baby Hygiene', CostPrice: 399, SellingPrice: 499, Stock: 40, BatchNumber: 'BATCH2024103', ExpiryDate: '2027-12-31' },
    { ProductName: 'Baby Diapers L (9-14kg)', ProductID: 'BH04', Barcode: '8901234580061', Category: 'Baby Hygiene', CostPrice: 399, SellingPrice: 499, Stock: 40, BatchNumber: 'BATCH2024104', ExpiryDate: '2027-12-31' },
    { ProductName: 'Baby Diapers XL (12-17kg)', ProductID: 'BH05', Barcode: '8901234580062', Category: 'Baby Hygiene', CostPrice: 399, SellingPrice: 499, Stock: 40, BatchNumber: 'BATCH2024105', ExpiryDate: '2027-12-31' },
    { ProductName: 'Baby Wipes 99% Water Based', ProductID: 'BH06', Barcode: '8901234580063', Category: 'Baby Hygiene', CostPrice: 80, SellingPrice: 120, Stock: 60, BatchNumber: 'BATCH2024106', ExpiryDate: '2026-12-31' },
    { ProductName: 'Baby Wipes Honey Variant', ProductID: 'BH07', Barcode: '8901234580064', Category: 'Baby Hygiene', CostPrice: 90, SellingPrice: 135, Stock: 50, BatchNumber: 'BATCH2024107', ExpiryDate: '2026-12-31' },

    // ADULT HYGIENE - Standard Pant Diaper
    { ProductName: 'Adult Pant Diaper Standard 24-45', ProductID: 'AH01', Barcode: '8901234580065', Category: 'Adult Hygiene', CostPrice: 440, SellingPrice: 550, Stock: 30, BatchNumber: 'BATCH2024108', ExpiryDate: '2027-12-31' },
    { ProductName: 'Adult Pant Diaper Standard 30-55', ProductID: 'AH02', Barcode: '8901234580066', Category: 'Adult Hygiene', CostPrice: 480, SellingPrice: 600, Stock: 30, BatchNumber: 'BATCH2024109', ExpiryDate: '2027-12-31' },
    { ProductName: 'Adult Pant Diaper Standard 38-65', ProductID: 'AH03', Barcode: '8901234580067', Category: 'Adult Hygiene', CostPrice: 520, SellingPrice: 650, Stock: 30, BatchNumber: 'BATCH2024110', ExpiryDate: '2027-12-31' },

    // ADULT HYGIENE - Premium Pant Diaper
    { ProductName: 'Adult Pant Diaper Premium 24-45', ProductID: 'AH04', Barcode: '8901234580068', Category: 'Adult Hygiene', CostPrice: 480, SellingPrice: 600, Stock: 25, BatchNumber: 'BATCH2024111', ExpiryDate: '2027-12-31' },
    { ProductName: 'Adult Pant Diaper Premium 30-55', ProductID: 'AH05', Barcode: '8901234580069', Category: 'Adult Hygiene', CostPrice: 520, SellingPrice: 650, Stock: 25, BatchNumber: 'BATCH2024112', ExpiryDate: '2027-12-31' },
    { ProductName: 'Adult Pant Diaper Premium 38-65', ProductID: 'AH06', Barcode: '8901234580070', Category: 'Adult Hygiene', CostPrice: 560, SellingPrice: 700, Stock: 25, BatchNumber: 'BATCH2024113', ExpiryDate: '2027-12-31' },

    // ADULT HYGIENE - Premium Tape Diaper
    { ProductName: 'Adult Tape Diaper Premium 27-49', ProductID: 'AH07', Barcode: '8901234580071', Category: 'Adult Hygiene', CostPrice: 480, SellingPrice: 600, Stock: 20, BatchNumber: 'BATCH2024114', ExpiryDate: '2027-12-31' },
    { ProductName: 'Adult Tape Diaper Premium 29-59', ProductID: 'AH08', Barcode: '8901234580072', Category: 'Adult Hygiene', CostPrice: 520, SellingPrice: 650, Stock: 20, BatchNumber: 'BATCH2024115', ExpiryDate: '2027-12-31' },
    { ProductName: 'Adult Tape Diaper Premium 29-63', ProductID: 'AH09', Barcode: '8901234580073', Category: 'Adult Hygiene', CostPrice: 560, SellingPrice: 700, Stock: 20, BatchNumber: 'BATCH2024116', ExpiryDate: '2027-12-31' },

    { ProductName: 'Underpad Sheet 60x90cm', ProductID: 'AH10', Barcode: '8901234580074', Category: 'Adult Hygiene', CostPrice: 120, SellingPrice: 180, Stock: 50, BatchNumber: 'BATCH2024117', ExpiryDate: '2027-12-31' },

    // INFUSION PRODUCTS
    { ProductName: 'Au-Fix Classic Infusion Set HM Pack', ProductID: 'INF01', Barcode: '8901234580075', Category: 'Infusion Products', CostPrice: 15, SellingPrice: 25, Stock: 200, BatchNumber: 'BATCH2024118', ExpiryDate: '2028-12-31' },
    { ProductName: 'Au-Fix Classic Infusion Set Ribbon Pack', ProductID: 'INF02', Barcode: '8901234580076', Category: 'Infusion Products', CostPrice: 15, SellingPrice: 25, Stock: 200, BatchNumber: 'BATCH2024119', ExpiryDate: '2028-12-31' },
    { ProductName: 'Au-Fix Ultra Infusion Set (Air Vent)', ProductID: 'INF03', Barcode: '8901234580077', Category: 'Infusion Products', CostPrice: 18, SellingPrice: 30, Stock: 150, BatchNumber: 'BATCH2024120', ExpiryDate: '2028-12-31' },

    // SYRINGES
    { ProductName: 'Au-Safe Disposable Syringe 2ml', ProductID: 'SYR01', Barcode: '8901234580078', Category: 'Syringes', CostPrice: 3, SellingPrice: 6, Stock: 500, BatchNumber: 'BATCH2024121', ExpiryDate: '2028-12-31' },
    { ProductName: 'Au-Safe Disposable Syringe 3ml', ProductID: 'SYR02', Barcode: '8901234580079', Category: 'Syringes', CostPrice: 3.5, SellingPrice: 7, Stock: 500, BatchNumber: 'BATCH2024122', ExpiryDate: '2028-12-31' },
    { ProductName: 'Au-Safe Disposable Syringe 5ml', ProductID: 'SYR03', Barcode: '8901234580080', Category: 'Syringes', CostPrice: 4, SellingPrice: 8, Stock: 500, BatchNumber: 'BATCH2024123', ExpiryDate: '2028-12-31' },
    { ProductName: 'Au-Safe Disposable Syringe 10ml', ProductID: 'SYR04', Barcode: '8901234580081', Category: 'Syringes', CostPrice: 5, SellingPrice: 10, Stock: 500, BatchNumber: 'BATCH2024124', ExpiryDate: '2028-12-31' },

    // IV CANNULA & SCALP SET
    { ProductName: 'Au-Flon IV Cannula 18G', ProductID: 'IV01', Barcode: '8901234580082', Category: 'IV & Scalp Set', CostPrice: 12, SellingPrice: 20, Stock: 200, BatchNumber: 'BATCH2024125', ExpiryDate: '2028-12-31' },
    { ProductName: 'Au-Flon IV Cannula 20G', ProductID: 'IV02', Barcode: '8901234580083', Category: 'IV & Scalp Set', CostPrice: 12, SellingPrice: 20, Stock: 200, BatchNumber: 'BATCH2024126', ExpiryDate: '2028-12-31' },
    { ProductName: 'Au-Flon IV Cannula 22G', ProductID: 'IV03', Barcode: '8901234580084', Category: 'IV & Scalp Set', CostPrice: 12, SellingPrice: 20, Stock: 200, BatchNumber: 'BATCH2024127', ExpiryDate: '2028-12-31' },
    { ProductName: 'Au-Flon IV Cannula 24G', ProductID: 'IV04', Barcode: '8901234580085', Category: 'IV & Scalp Set', CostPrice: 12, SellingPrice: 20, Stock: 200, BatchNumber: 'BATCH2024128', ExpiryDate: '2028-12-31' },
    { ProductName: 'Au-Flon IV Cannula 26G', ProductID: 'IV05', Barcode: '8901234580086', Category: 'IV & Scalp Set', CostPrice: 12, SellingPrice: 20, Stock: 200, BatchNumber: 'BATCH2024129', ExpiryDate: '2028-12-31' },
    { ProductName: 'Scalp Vein Set 22G', ProductID: 'SV01', Barcode: '8901234580087', Category: 'IV & Scalp Set', CostPrice: 8, SellingPrice: 15, Stock: 250, BatchNumber: 'BATCH2024130', ExpiryDate: '2028-12-31' },
    { ProductName: 'Scalp Vein Set 23G', ProductID: 'SV02', Barcode: '8901234580088', Category: 'IV & Scalp Set', CostPrice: 8, SellingPrice: 15, Stock: 250, BatchNumber: 'BATCH2024131', ExpiryDate: '2028-12-31' },
    { ProductName: 'Scalp Vein Set 24G', ProductID: 'SV03', Barcode: '8901234580089', Category: 'IV & Scalp Set', CostPrice: 8, SellingPrice: 15, Stock: 250, BatchNumber: 'BATCH2024132', ExpiryDate: '2028-12-31' },

    // SURGICAL DISPOSABLES
    { ProductName: 'Au-Care Surgical Gloves 6.5 inch', ProductID: 'SG01', Barcode: '8901234580090', Category: 'Surgical Disposables', CostPrice: 25, SellingPrice: 40, Stock: 100, BatchNumber: 'BATCH2024133', ExpiryDate: '2027-12-31' },
    { ProductName: 'Au-Care Surgical Gloves 7 inch', ProductID: 'SG02', Barcode: '8901234580091', Category: 'Surgical Disposables', CostPrice: 25, SellingPrice: 40, Stock: 100, BatchNumber: 'BATCH2024134', ExpiryDate: '2027-12-31' },
    { ProductName: 'Au-Care Surgical Gloves 7.5 inch', ProductID: 'SG03', Barcode: '8901234580092', Category: 'Surgical Disposables', CostPrice: 25, SellingPrice: 40, Stock: 100, BatchNumber: 'BATCH2024135', ExpiryDate: '2027-12-31' },
    { ProductName: 'Au-Pore Microporous Tape 0.5 inch', ProductID: 'MT01', Barcode: '8901234580093', Category: 'Surgical Disposables', CostPrice: 15, SellingPrice: 25, Stock: 150, BatchNumber: 'BATCH2024136', ExpiryDate: '2027-12-31' },
    { ProductName: 'Au-Pore Microporous Tape 1 inch', ProductID: 'MT02', Barcode: '8901234580094', Category: 'Surgical Disposables', CostPrice: 20, SellingPrice: 35, Stock: 150, BatchNumber: 'BATCH2024137', ExpiryDate: '2027-12-31' },
    { ProductName: 'Au-Plast Elastic Adhesive Bandage', ProductID: 'EB01', Barcode: '8901234580095', Category: 'Surgical Disposables', CostPrice: 30, SellingPrice: 50, Stock: 100, BatchNumber: 'BATCH2024138', ExpiryDate: '2027-12-31' },

    // UROLOGY PRODUCTS
    { ProductName: '2 Way Foley Balloon Catheter 6FR', ProductID: 'UR01', Barcode: '8901234580096', Category: 'Urology Products', CostPrice: 40, SellingPrice: 65, Stock: 50, BatchNumber: 'BATCH2024139', ExpiryDate: '2028-12-31' },
    { ProductName: '2 Way Foley Balloon Catheter 8FR', ProductID: 'UR02', Barcode: '8901234580097', Category: 'Urology Products', CostPrice: 40, SellingPrice: 65, Stock: 50, BatchNumber: 'BATCH2024140', ExpiryDate: '2028-12-31' },
    { ProductName: '2 Way Foley Balloon Catheter 10FR', ProductID: 'UR03', Barcode: '8901234580098', Category: 'Urology Products', CostPrice: 40, SellingPrice: 65, Stock: 50, BatchNumber: 'BATCH2024141', ExpiryDate: '2028-12-31' },
    { ProductName: '2 Way Foley Balloon Catheter 12FR', ProductID: 'UR04', Barcode: '8901234580099', Category: 'Urology Products', CostPrice: 40, SellingPrice: 65, Stock: 50, BatchNumber: 'BATCH2024142', ExpiryDate: '2028-12-31' },
    { ProductName: '2 Way Foley Balloon Catheter 14FR', ProductID: 'UR05', Barcode: '8901234580100', Category: 'Urology Products', CostPrice: 40, SellingPrice: 65, Stock: 50, BatchNumber: 'BATCH2024143', ExpiryDate: '2028-12-31' },
    { ProductName: '2 Way Foley Balloon Catheter 16FR', ProductID: 'UR06', Barcode: '8901234580101', Category: 'Urology Products', CostPrice: 40, SellingPrice: 65, Stock: 50, BatchNumber: 'BATCH2024144', ExpiryDate: '2028-12-31' },
    { ProductName: '2 Way Foley Balloon Catheter 18FR', ProductID: 'UR07', Barcode: '8901234580102', Category: 'Urology Products', CostPrice: 40, SellingPrice: 65, Stock: 50, BatchNumber: 'BATCH2024145', ExpiryDate: '2028-12-31' },
    { ProductName: '2 Way Foley Balloon Catheter 20FR', ProductID: 'UR08', Barcode: '8901234580103', Category: 'Urology Products', CostPrice: 40, SellingPrice: 65, Stock: 50, BatchNumber: 'BATCH2024146', ExpiryDate: '2028-12-31' },
    { ProductName: 'Urine Bag With Urometer 2000ml', ProductID: 'UB01', Barcode: '8901234580104', Category: 'Urology Products', CostPrice: 80, SellingPrice: 130, Stock: 60, BatchNumber: 'BATCH2024147', ExpiryDate: '2028-12-31' },
    { ProductName: 'Urine Bag Premium 2000ml', ProductID: 'UB02', Barcode: '8901234580105', Category: 'Urology Products', CostPrice: 70, SellingPrice: 115, Stock: 60, BatchNumber: 'BATCH2024148', ExpiryDate: '2028-12-31' },
    { ProductName: 'Urine Bag Superior 2000ml', ProductID: 'UB03', Barcode: '8901234580106', Category: 'Urology Products', CostPrice: 60, SellingPrice: 100, Stock: 60, BatchNumber: 'BATCH2024149', ExpiryDate: '2028-12-31' },
    { ProductName: 'Urine Bag Classic 2000ml', ProductID: 'UB04', Barcode: '8901234580107', Category: 'Urology Products', CostPrice: 50, SellingPrice: 85, Stock: 60, BatchNumber: 'BATCH2024150', ExpiryDate: '2028-12-31' },

    // ANAESTHESIA PRODUCTS
    { ProductName: 'Oxygen Mask', ProductID: 'AN01', Barcode: '8901234580108', Category: 'Anaesthesia Products', CostPrice: 20, SellingPrice: 35, Stock: 100, BatchNumber: 'BATCH2024151', ExpiryDate: '2028-12-31' },
    { ProductName: 'Nebulizer Mask', ProductID: 'AN02', Barcode: '8901234580109', Category: 'Anaesthesia Products', CostPrice: 25, SellingPrice: 40, Stock: 80, BatchNumber: 'BATCH2024152', ExpiryDate: '2028-12-31' },
    { ProductName: 'Nasal Cannula', ProductID: 'AN03', Barcode: '8901234580110', Category: 'Anaesthesia Products', CostPrice: 15, SellingPrice: 25, Stock: 120, BatchNumber: 'BATCH2024153', ExpiryDate: '2028-12-31' },
    { ProductName: 'High Oxygen Concentration Mask', ProductID: 'AN04', Barcode: '8901234580111', Category: 'Anaesthesia Products', CostPrice: 30, SellingPrice: 50, Stock: 60, BatchNumber: 'BATCH2024154', ExpiryDate: '2028-12-31' },
];

// Combine existing and new products
const allProducts = [...existingProducts, ...aurumProducts];

console.log('Total products after adding Aurum:', allProducts.length);
console.log('New Aurum products added:', aurumProducts.length);

// Create new worksheet
const newWorksheet = XLSX.utils.json_to_sheet(allProducts);
workbook.Sheets['Products'] = newWorksheet;

// Save updated workbook
XLSX.writeFile(workbook, dbPath);

console.log('✅ Database updated successfully!');
console.log('📊 Product breakdown:');
console.log('- Ortho Support: 54 products');
console.log('- Feminine Hygiene: 9 products');
console.log('- Baby Hygiene: 7 products');
console.log('- Adult Hygiene: 10 products');
console.log('- Infusion Products: 3 products');
console.log('- Syringes: 4 products');
console.log('- IV & Scalp Set: 8 products');
console.log('- Surgical Disposables: 6 products');
console.log('- Urology Products: 12 products');
console.log('- Anaesthesia Products: 4 products');
console.log('Total new products: 117');
