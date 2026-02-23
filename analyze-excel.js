const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

async function analyzeExcel() {
    const excelPath = path.join(__dirname, 'database', 'template.xlsx');
    if (!fs.existsSync(excelPath)) {
        console.log('Error: Excel file not found');
        return;
    }

    const workbook = XLSX.readFile(excelPath);
    console.log('Sheets in workbook:', Object.keys(workbook.Sheets));

    const sheet = workbook.Sheets['Products'];
    if (!sheet) {
        console.log('Error: Products sheet not found');
        return;
    }

    const data = XLSX.utils.sheet_to_json(sheet);
    console.log('--- ANALYSIS ---');
    console.log('TotalRows:', data.length);

    const barcodes = new Map();
    const missingBarcode = [];

    data.forEach((p, index) => {
        const rowNum = index + 2;
        if (!p.Barcode) {
            missingBarcode.push(rowNum);
        } else {
            if (!barcodes.has(p.Barcode)) {
                barcodes.set(p.Barcode, []);
            }
            barcodes.get(p.Barcode).push(rowNum);
        }
    });

    console.log('UniqueBarcodes:', barcodes.size);
    console.log('EmptyBarcodes:', missingBarcode.length);

    let duplicatesCount = 0;
    barcodes.forEach((rows, bc) => {
        if (rows.length > 1) {
            duplicatesCount += (rows.length - 1);
        }
    });
    console.log('DuplicateRows:', duplicatesCount);

    if (missingBarcode.length > 0) {
        console.log('FirstFiveEmpty:', missingBarcode.slice(0, 5).join(', '));
    }

    if (duplicatesCount > 0) {
        console.log('FirstFiveDuplicateGroups:');
        let count = 0;
        for (const [bc, rows] of barcodes) {
            if (rows.length > 1) {
                console.log(`Barcode: ${bc}, Rows: ${rows.join(', ')}`);
                count++;
            }
            if (count >= 5) break;
        }
    }
}

analyzeExcel();
