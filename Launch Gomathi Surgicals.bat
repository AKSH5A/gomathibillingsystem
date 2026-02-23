@echo off
title Gomathi Surgicals Billing System
cd /d "%~dp0"

echo.
echo ========================================
echo  Gomathi Surgicals Billing System
echo ========================================
echo.
echo Starting application...
echo.

REM Set environment variable for Electron
set ELECTRON_START_URL=http://localhost:3000

REM Check if npm start is already running
tasklist /FI "IMAGENAME eq node.exe" 2>NUL | find /I /N "node.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo React server is already running...
    echo Launching desktop application...
    start /B npx electron .
) else (
    echo Starting React server and desktop application...
    start /B cmd /c "npm start"
    timeout /t 10 /nobreak >nul
    start /B npx electron .
)

echo.
echo Application launched successfully!
echo.
echo IMPORTANT: Do NOT close this window!
echo Closing this window will stop the application.
echo.
echo To close the application:
echo 1. Close the desktop window
echo 2. Then close this terminal window
echo.
pause
