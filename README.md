MERN + Vite + Tailwind - Complete sample implementation (learning/demo)
-----------------------------------------------------------------------
This project implements:
- Frontend: React + Vite + Tailwind, with AuthContext, Login/Register, protected Dashboard.
- Backend: Node + Express + Mongoose, JWT access + refresh tokens with httpOnly cookies.

IMPORTANT:
- This is a demo implementation intended for local development and learning.
- Replace secrets in .env, and secure refresh token storage for production.

Quick start (requires Node.js and npm):
1. Backend:
   cd server
   npm install
   cp .env.example .env  (edit values)
   npm run dev

2. Frontend:
   cd client
   npm install
   npm run dev

The frontend Vite dev server runs on http://localhost:5173 and proxies API calls to backend at http://localhost:5000.
