#!/bin/bash
# ✦ Royal Edge Salon — Local Setup & Run Script
# Run this from the root of royal-edge-upgraded/

set -e

echo ""
echo "✦ ─────────────────────────────────────── ✦"
echo "   Royal Edge Unisex Salon — Local Setup"
echo "✦ ─────────────────────────────────────── ✦"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌  Node.js not found. Please install Node.js 18+ from https://nodejs.org"
  exit 1
fi

echo "✔  Node.js: $(node -v)"

# ── Backend Setup ──────────────────────────────────
echo ""
echo "▶  Setting up backend..."

cd backend

# Create .env if it doesn't exist
if [ ! -f .env ]; then
  cp .env.example .env
  echo "✔  Created backend/.env from .env.example"
  echo ""
  echo "⚠  IMPORTANT: Edit backend/.env and set your MongoDB URI + JWT Secret"
  echo "   Default uses local MongoDB: mongodb://localhost:27017/royal-edge-salon"
  echo ""
fi

npm install --silent
echo "✔  Backend dependencies installed"

# Seed owner account (safe to run multiple times)
node data/seed.js
echo "✔  Owner account seeded"

cd ..

# ── Frontend Setup ─────────────────────────────────
echo ""
echo "▶  Setting up frontend..."
cd frontend
npm install --silent
echo "✔  Frontend dependencies installed"
cd ..

# ── Launch ─────────────────────────────────────────
echo ""
echo "✦ ─────────────────────────────────────── ✦"
echo "   Starting Royal Edge Salon"
echo "✦ ─────────────────────────────────────── ✦"
echo ""
echo "   Backend  → http://localhost:5000"
echo "   Frontend → http://localhost:5173"
echo ""
echo "   Owner Login:"
echo "   Email:    owner@royaledge.com"
echo "   Password: admin123"
echo ""
echo "✦ ─────────────────────────────────────── ✦"
echo ""

# Start both concurrently using two terminal processes
# Open backend in background
(cd backend && npm run dev) &
BACKEND_PID=$!

# Give backend a moment to start
sleep 2

# Start frontend
(cd frontend && npm run dev) &
FRONTEND_PID=$!

# Wait and handle Ctrl+C
trap "echo ''; echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT SIGTERM

wait
