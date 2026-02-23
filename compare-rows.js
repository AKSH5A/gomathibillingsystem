const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

async function compareRows() {
    const excelPath = path.join(__dirname, 'database', 'template.xlsx');
    const workbook = XLSX.readFile(excelPath);
    const sheet = workbook.Sheets['Products'];
    const data = XLSX.utils.sheet_to_json(sheet);

    const bc = '8901234580005';
    const matches = data.filter(p => p.Barcode === bc);

    console.log(`Found ${matches.length} matches for barcode ${bc}`);
    matches.forEach((p, i) => {
        console.log(`Match ${i + 1}:`, JSON.stringify(p, null, 2));
    });
}

compareRows();
