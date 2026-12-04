@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 18 or later, then run this file again.
  pause
  exit /b 1
)
if not defined ADMIN_PASSWORD set /p ADMIN_PASSWORD=Admin password for this session: 
node server.cjs
pause
