@echo off
cls
echo.
echo ================================================
echo   GOMATHI SURGICALS BILLING SYSTEM
echo ================================================
echo.
echo Starting application, please wait...
echo.

cd /d "d:\Gomathi surgicals"

REM Kill any existing node processes to start fresh
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM electron.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo [1/3] Starting React server...
start /B cmd /c "npm start >nul 2>&1"

echo [2/3] Waiting for server to be ready...
timeout /t 15 /nobreak >nul

echo [3/3] Launching desktop application...
set ELECTRON_START_URL=http://localhost:3000
start "" npx electron .

echo.
echo ================================================
echo   APPLICATION LAUNCHED SUCCESSFULLY!
echo ================================================
echo.
echo The desktop window should appear shortly.
echo.
echo Login credentials:
echo   Username: admin
echo   Password: admin123
echo.
echo IMPORTANT: Keep this window open while using the app.
echo Press any key to close the application...
pause >nul

REM Clean up when user closes
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM electron.exe >nul 2>&1
exit
