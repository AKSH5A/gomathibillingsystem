import excelService from './excelService';

class InventoryService {
    // Check low stock products
    async getLowStockProducts(threshold = 10) {
        try {
            const products = await excelService.getProducts();
            return products.filter(p => p.Stock <= threshold && p.Stock > 0);
        } catch (error) {
            console.error('Error getting low stock products:', error);
            return [];
        }
    }

    // Check out of stock products
    async getOutOfStockProducts() {
        try {
            const products = await excelService.getProducts();
            return products.filter(p => p.Stock === 0);
        } catch (error) {
            console.error('Error getting out of stock products:', error);
            return [];
        }
    }

    // Check expiring products
    async getExpiringProducts(daysThreshold = 90) {
        try {
            const products = await excelService.getProducts();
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
            const products = await excelService.getProducts();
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
            const products = await excelService.getProducts();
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

    // Search products
    async searchProducts(query) {
        try {
            const products = await excelService.getProducts();
            const lowerQuery = query.toLowerCase();

            return products.filter(p =>
                p.ProductName?.toLowerCase().includes(lowerQuery) ||
                p.ProductID?.toLowerCase().includes(lowerQuery) ||
                p.Barcode?.toLowerCase().includes(lowerQuery) ||
                p.BatchNumber?.toLowerCase().includes(lowerQuery)
            );
        } catch (error) {
            console.error('Error searching products:', error);
            return [];
        }
    }

    // Filter by category
    async filterByCategory(category) {
        try {
            const products = await excelService.getProducts();
            if (!category || category === 'All') return products;
            return products.filter(p => p.Category === category);
        } catch (error) {
            console.error('Error filtering by category:', error);
            return [];
        }
    }
}

export default new InventoryService();
