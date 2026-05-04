@echo off
REM ✦ Royal Edge Salon — Windows Local Setup & Run Script

echo.
echo ✦ ─────────────────────────────────────── ✦
echo    Royal Edge Unisex Salon — Local Setup
echo ✦ ─────────────────────────────────────── ✦
echo.

REM Check Node.js
node -v >nul 2>&1
if errorlevel 1 (
  echo ❌  Node.js not found. Install from https://nodejs.org
  pause
  exit /b 1
)

echo ✔  Node.js found

REM ── Backend ──────────────────────────────────────
echo.
echo ▶  Setting up backend...
cd backend

if not exist .env (
  copy .env.example .env
  echo ✔  Created backend\.env — edit it to set your MongoDB URI
)

call npm install --silent
echo ✔  Backend dependencies installed

node data/seed.js
echo ✔  Owner account seeded

cd ..

REM ── Frontend ─────────────────────────────────────
echo.
echo ▶  Setting up frontend...
cd frontend
call npm install --silent
echo ✔  Frontend dependencies installed
cd ..

REM ── Launch ───────────────────────────────────────
echo.
echo ✦ ─────────────────────────────────────── ✦
echo    Launching — two windows will open
echo    Backend  → http://localhost:5000
echo    Frontend → http://localhost:5173
echo.
echo    Owner Login: owner@royaledge.com / admin123
echo ✦ ─────────────────────────────────────── ✦
echo.

start "Royal Edge Backend" cmd /k "cd backend && npm run dev"
timeout /t 2 /nobreak >nul
start "Royal Edge Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ✔  Both servers started in new windows.
pause
