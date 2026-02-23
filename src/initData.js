// Script to load sample data into browser localStorage
import excelService from './services/excelService';

export const initializeSampleData = async () => {
    // Check if data already exists
    const existingProducts = localStorage.getItem('gomathi_products');

    if (!existingProducts || JSON.parse(existingProducts).length === 0) {
        console.log('Loading sample data...');
        await excelService.loadSampleData();
        console.log('Sample data loaded successfully!');
    }
};
