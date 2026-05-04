# ✦ Royal Edge Unisex Salon — v2.1

Full-stack salon booking application with User, Owner, Gallery, and Staff interfaces.

---

## 🚀 Quick Start (Easiest Way)

```bash
# macOS / Linux
chmod +x start.sh && ./start.sh

# Windows — double-click or run:
start.bat
```

Both scripts: install all deps → seed owner account → launch backend + frontend.

**Open your browser → http://localhost:5173**

---

## 📁 Folder Structure

```
royal-edge-upgraded/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register / Login
│   │   └── bookingController.js   # Booking CRUD + admin stats
│   ├── data/
│   │   └── seed.js                # Creates the owner account
│   ├── middleware/
│   │   └── auth.js                # JWT protect + ownerOnly guard
│   ├── models/
│   │   ├── User.js                # User model (role: user | owner)
│   │   └── Booking.js             # Booking model + barber auto-assign
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── bookingRoutes.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx    # Global auth state
    │   ├── pages/
    │   │   ├── LoginPage.jsx      # /login
    │   │   ├── UserPage.jsx       # /user — booking form
    │   │   ├── MyBookingsPage.jsx # /my-bookings
    │   │   ├── AdminPage.jsx      # /admin — dashboard
    │   │   └── StaffPage.jsx      # /staff — team profiles
    │   ├── utils/
    │   │   └── api.js             # Fetch wrapper
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Step-by-Step Setup

### Prerequisites
- Node.js 18+ installed
- MongoDB running locally (`mongodb://localhost:27017`) OR a MongoDB Atlas URI

---

### 1. Setup Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/royal-edge-salon
JWT_SECRET=change_this_to_a_long_random_string
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Install dependencies and seed the owner account:
```bash
npm install
node data/seed.js     # Creates owner account
npm run dev           # Start backend (nodemon)
```

Backend runs at: **http://localhost:5000**

Owner credentials (created by seed):
- Email: `owner@royaledge.com`
- Password: `admin123`

---

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 🌐 Routes

| URL             | Access        | Description                    |
|-----------------|---------------|--------------------------------|
| `/login`        | Public        | Login or Register              |
| `/staff`        | Public        | Staff profile page             |
| `/gallery`      | Public        | Service pics & client results  |
| `/user`         | Logged-in     | Book appointment               |
| `/my-bookings`  | Logged-in     | View your bookings             |
| `/admin`        | Owner only    | Dashboard with charts          |

---

## 🔌 API Endpoints

| Method | Endpoint                          | Auth     | Description              |
|--------|-----------------------------------|----------|--------------------------|
| POST   | `/api/auth/register`              | Public   | Register new user        |
| POST   | `/api/auth/login`                 | Public   | Login                    |
| GET    | `/api/auth/me`                    | JWT      | Get current user         |
| POST   | `/api/bookings`                   | JWT      | Create booking           |
| GET    | `/api/bookings/my`                | JWT      | My bookings              |
| GET    | `/api/bookings/slots?date=`       | Public   | Slot availability        |
| GET    | `/api/bookings/admin/bookings`    | Owner    | All bookings             |
| GET    | `/api/bookings/admin/stats`       | Owner    | Dashboard stats          |
| PUT    | `/api/bookings/:id/status`        | Owner    | Mark as completed        |

---

## 👥 Staff

| Name             | Gender | Role                        |
|------------------|--------|-----------------------------|
| Tejas Patil      | Male   | Senior Hair Stylist         |
| Rohan Jadhav     | Male   | Owner & Master Barber       |
| Priyanka Sharma  | Female | Hair Colorist & Stylist     |
| Ayesha Kapoor    | Female | Beauty & Skin Care Expert   |

**Barber Assignment Logic:**
- Max 4 bookings per time slot (one per barber)
- Barbers assigned sequentially: Tejas → Rohan → Priyanka → Ayesha
- If all 4 are booked → slot shows "FULL"

---

## 🏭 Production Deployment

### Backend (e.g., Railway / Render)
1. Set all env variables on the platform
2. Set `NODE_ENV=production`
3. Set `FRONTEND_URL=https://your-frontend-domain.com`
4. Run: `npm start`

### Frontend (e.g., Vercel / Netlify)
1. Set `VITE_API_URL` if not using proxy
2. Update `vite.config.js` proxy target to your backend URL
3. Run: `npm run build`
4. Deploy the `dist/` folder

---

## 🔐 Security Notes

- JWTs expire in 7 days
- Passwords are bcrypt hashed (10 salt rounds)
- Owner routes are double-protected: JWT + role check
- CORS restricted to `FRONTEND_URL` in production
- Change `JWT_SECRET` and owner password before going live!
