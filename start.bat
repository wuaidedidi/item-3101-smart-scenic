@echo off
chcp 65001 >nul 2>&1
title Smart Scenic Area - Deploy
color 0A

:: Switch to script directory (handles Chinese paths)
cd /d "%~dp0"

echo ============================================
echo    Smart Scenic Area - Local Deploy
echo ============================================
echo.

:: Clear proxy env vars
set "HTTP_PROXY="
set "HTTPS_PROXY="
set "http_proxy="
set "https_proxy="
set "ALL_PROXY="
set "all_proxy="
set "NO_PROXY="
set "no_proxy="

echo [1/5] Checking Python...
where python >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [Error] Python not found. Install Python 3.8+ and add to PATH
    pause
    exit /b 1
)
python --version

echo [2/5] Checking Node.js...
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [Error] Node.js not found. Install Node.js 16+ and add to PATH
    pause
    exit /b 1
)
node --version

echo [3/5] Installing backend dependencies...
if not exist "backend\venv" (
    echo       Creating Python venv...
    python -m venv backend\venv
)
call backend\venv\Scripts\activate.bat
:: Install deps via Python script to bypass Windows system proxy in registry
python backend\install_deps.py
if %ERRORLEVEL% NEQ 0 (
    echo [Error] Backend dependency install failed
    echo         Please check your network, then retry.
    pause
    exit /b 1
)
echo       Backend dependencies OK

echo [4/5] Installing frontend dependencies...
cd /d "%~dp0frontend"
if not exist "node_modules" (
    echo       Installing npm packages...
    call npm install --registry=https://registry.npmmirror.com
    if %ERRORLEVEL% NEQ 0 (
        echo [Error] Frontend dependency install failed
        pause
        exit /b 1
    )
)
echo       Frontend dependencies OK
cd /d "%~dp0"

echo [5/5] Starting services...
echo.

:: Write helper scripts using %%~dp0 (resolved at runtime, safe with Chinese paths)
> "_start_backend.bat" (
    echo @echo off
    echo cd /d "%%~dp0backend"
    echo call "%%~dp0backend\venv\Scripts\activate.bat"
    echo python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
)

> "_start_frontend.bat" (
    echo @echo off
    echo cd /d "%%~dp0frontend"
    echo npx vite --port 3000 --open
)

:: Start backend
start "scenic-backend" cmd /c "_start_backend.bat"

:: Wait for backend
echo       Waiting for backend...
:wait_backend
timeout /t 2 /nobreak >nul
powershell -NoProfile -Command "try { Invoke-WebRequest -Uri 'http://localhost:8000/api/health' -UseBasicParsing -TimeoutSec 3 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1
if %ERRORLEVEL% NEQ 0 goto :wait_backend
echo       Backend started

:: Start frontend
start "scenic-frontend" cmd /c "_start_frontend.bat"

timeout /t 3 /nobreak >nul

echo.
echo ============================================
echo    Deploy OK!
echo ============================================
echo    Frontend:  http://localhost:3000
echo    Backend:   http://localhost:8000
echo    API Docs:  http://localhost:8000/docs
echo ============================================
echo.
echo    Admin:     admin / 123456
echo    Staff:     staff01 / 123456
echo    Visitor:   visitor01 / 123456
echo ============================================
echo.
echo    Press any key to stop all services
echo.
pause >nul

:: Stop services by port
echo Stopping services...
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":8000.*LISTENING" 2^>nul') do (
    taskkill /PID %%p /F >nul 2>&1
)
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":3000.*LISTENING" 2^>nul') do (
    taskkill /PID %%p /F >nul 2>&1
)

:: Clean up
del "_start_backend.bat" >nul 2>&1
del "_start_frontend.bat" >nul 2>&1

echo Services stopped
exit /b 0
