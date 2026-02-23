import excelService from './excelService';

class AuthService {
    constructor() {
        this.currentUser = null;
        this.loadCurrentUser();
    }

    // Load current user from localStorage
    loadCurrentUser() {
        const userStr = localStorage.getItem('currentUser');
        if (userStr) {
            this.currentUser = JSON.parse(userStr);
        }
    }

    // Login
    async login(username, password) {
        try {
            const users = await excelService.getUsers();

            // Simple password check (in production, use proper hashing)
            const user = users.find(u =>
                u.Username === username && u.Password === password
            );

            if (!user) {
                throw new Error('Invalid username or password');
            }

            // Store user session
            this.currentUser = {
                username: user.Username,
                role: user.Role,
                name: user.Name
            };

            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));

            return this.currentUser;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    // Logout
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }

    // Check if user is authenticated
    isAuthenticated() {
        return this.currentUser !== null;
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user has admin role
    isAdmin() {
        return this.currentUser?.role === 'Admin';
    }

    // Check if user has cashier role
    isCashier() {
        return this.currentUser?.role === 'Cashier';
    }

    // Check permission
    hasPermission(permission) {
        if (!this.currentUser) return false;

        const permissions = {
            'Admin': ['view_products', 'add_product', 'edit_product', 'delete_product', 'billing', 'reports', 'settings'],
            'Cashier': ['view_products', 'billing']
        };

        return permissions[this.currentUser.role]?.includes(permission) || false;
    }
}

export default new AuthService();
