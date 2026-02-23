import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Auth/Login';
import Layout from './components/Layout/Layout';
import Dashboard from './components/Dashboard/Dashboard';
import ProductList from './components/Products/ProductList';
import BillingPage from './components/Billing/BillingPage';
import Reports from './components/Reports/Reports';
import Settings from './components/Settings/Settings';
import authService from './services/authService';
import './styles/theme.css';
import './App.css';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [darkMode, setDarkMode] = useState(false);

    useEffect(() => {
        setIsAuthenticated(authService.isAuthenticated());

        // Load dark mode preference
        const savedDarkMode = localStorage.getItem('darkMode') === 'true';
        setDarkMode(savedDarkMode);
        if (savedDarkMode) {
            document.body.classList.add('dark-mode');
        }

        // Initialize sample data for browser mode
        const initData = async () => {
            const products = localStorage.getItem('gomathi_products');
            if (!products || JSON.parse(products).length === 0) {
                // Load sample data from public folder
                try {
                    const response = await fetch('/database/template.xlsx');
                    if (response.ok) {
                        const arrayBuffer = await response.arrayBuffer();
                        const XLSX = await import('xlsx');
                        const workbook = XLSX.read(arrayBuffer, { type: 'array' });

                        const productsData = XLSX.utils.sheet_to_json(workbook.Sheets['Products']);
                        const usersData = XLSX.utils.sheet_to_json(workbook.Sheets['Users']);

                        localStorage.setItem('gomathi_products', JSON.stringify(productsData));
                        localStorage.setItem('gomathi_users', JSON.stringify(usersData));
                        localStorage.setItem('gomathi_invoices', JSON.stringify([]));

                        console.log('✅ Sample data loaded:', productsData.length, 'products');
                    }
                } catch (error) {
                    console.error('Error loading sample data:', error);
                }
            }
        };

        initData();
    }, []);

    const handleLogin = () => {
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        authService.logout();
        setIsAuthenticated(false);
    };

    const toggleDarkMode = () => {
        const newDarkMode = !darkMode;
        setDarkMode(newDarkMode);
        localStorage.setItem('darkMode', newDarkMode.toString());

        if (newDarkMode) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    };

    if (!isAuthenticated) {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <Router>
            <Layout onLogout={handleLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/products" element={<ProductList />} />
                    <Route path="/billing" element={<BillingPage />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Layout>
        </Router>
    );
}

export default App;
