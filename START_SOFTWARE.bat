@echo off
title Brother Mobiles Shop Layyah - Installment Management System
color 0A

echo ======================================================================
echo   BROTHER MOBILES SHOP LAYYAH - INSTALLMENT SOFTWARE (LIVE ENGINE)
echo ======================================================================
echo.
echo   Starting Next.js App & WhatsApp Multi-Device AI Voice Engine...
echo.

cd /d "%~dp0"

:: Open Browser after 3 seconds
start "" powershell -Command "Start-Sleep -Seconds 3; Start-Process 'http://localhost:3000'"

:: Run Next.js and WhatsApp Bot together
npm run start:all

pause
