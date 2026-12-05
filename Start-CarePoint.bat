@echo off
title CarePoint - Client Demonstration
cd /d "%~dp0"

echo ======================================
echo       CAREPOINT DENTAL CLINIC
echo ======================================

if not exist "node_modules" (
    echo Installing dependencies...
    call bun install
)

if not exist "dist\index.html" (
    echo Building the site...
    call bun run build
)

echo Starting the API...
start "CarePoint API" cmd /k "cd /d ""%~dp0"" && bun run dev:api"

echo Starting the website...
start "CarePoint Website" cmd /k "cd /d ""%~dp0"" && bun run dev"

timeout /t 7 /nobreak >nul
start "" http://127.0.0.1:5173

echo.
echo CarePoint is starting. Keep both windows open while demonstrating.
pause
