@echo off
echo ========================================
echo Gomathi Surgicals Billing System
echo Quick Start Script
echo ========================================
echo.

echo [1/3] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js is installed

echo.
echo [2/3] Installing dependencies...
echo This may take a few minutes on first run...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo ✓ Dependencies installed

echo.
echo [3/3] Creating database template...
node create-database.js
if %errorlevel% neq 0 (
    echo ERROR: Failed to create database
    pause
    exit /b 1
)

echo.
echo ========================================
echo ✓ Setup Complete!
echo ========================================
echo.
echo Starting the application...
echo.
echo Default Login:
echo   Admin: admin / admin123
echo   Cashier: cashier / cashier123
echo.
echo Press Ctrl+C to stop the application
echo ========================================
echo.

npm run dev
