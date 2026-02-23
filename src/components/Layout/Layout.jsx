import React from 'react';
import Sidebar from './Sidebar';
import './Layout.css';

function Layout({ children, onLogout, darkMode, toggleDarkMode }) {
    return (
        <div className="app-container">
            <Sidebar onLogout={onLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
            <main className="main-content">
                {children}
            </main>
        </div>
    );
}

export default Layout;
