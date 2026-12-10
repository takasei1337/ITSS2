@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ==========================================
echo   Project Compass - Khoi chay du an
echo ==========================================
echo.

if exist "%ProgramFiles%\nodejs" set "PATH=%ProgramFiles%\nodejs;%PATH%"
if exist "%APPDATA%\npm" set "PATH=%APPDATA%\npm;%PATH%"

where node >nul 2>&1
if errorlevel 1 (
  echo [LOI] Khong tim thay Node.js. Vui long cai dat Node.js truoc khi chay.
  pause
  exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
  echo [LOI] Khong tim thay npm. Vui long kiem tra lai cai dat Node.js.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/2] Dang cai dat cac goi phu thuoc...
  call npm.cmd install
  if errorlevel 1 (
    echo [LOI] Cai dat dependencies that bai.
    pause
    exit /b 1
  )
) else (
  echo [1/2] Da co thu muc node_modules, bo qua npm install.
)

echo [2/2] Dang khoi dong Vite dev server va mo trinh duyet...
echo Nhan Ctrl + C trong cua so nay de dung server.
echo.
call npm.cmd run dev -- --open

echo.
echo Server da dung.
pause
