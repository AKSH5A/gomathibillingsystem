import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    FileText,
    Settings as SettingsIcon,
    LogOut,
    Moon,
    Sun
} from 'lucide-react';
import authService from '../../services/authService';
import './Sidebar.css';

function Sidebar({ onLogout, darkMode, toggleDarkMode }) {
    const currentUser = authService.getCurrentUser();

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', permission: null },
        { path: '/products', icon: Package, label: 'Products', permission: 'view_products' },
        { path: '/billing', icon: ShoppingCart, label: 'Billing', permission: 'billing' },
        { path: '/reports', icon: FileText, label: 'Reports', permission: 'reports' },
        { path: '/settings', icon: SettingsIcon, label: 'Settings', permission: 'settings' }
    ];

    const visibleNavItems = navItems.filter(item =>
        !item.permission || authService.hasPermission(item.permission)
    );

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h2>GOMATHI SURGICALS</h2>
                <p>Billing System</p>
            </div>

            <nav className="sidebar-nav">
                {visibleNavItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `nav-item ${isActive ? 'active' : ''}`
                        }
                    >
                        <item.icon size={20} />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="user-avatar">
                        {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="user-details">
                        <p className="user-name">{currentUser?.name || 'User'}</p>
                        <p className="user-role">{currentUser?.role || 'Role'}</p>
                    </div>
                </div>

                <button
                    className="sidebar-btn"
                    onClick={toggleDarkMode}
                    title={darkMode ? 'Light Mode' : 'Dark Mode'}
                >
                    {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                    <span>{darkMode ? 'Light' : 'Dark'}</span>
                </button>

                <button
                    className="sidebar-btn logout-btn"
                    onClick={onLogout}
                >
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
