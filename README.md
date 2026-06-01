# 🌾 Farmer Registration & Login System

A full-stack PERN app (PostgreSQL + Express + React + Node.js) for farmer registration, login, and profile management.

---

## 📁 Project Structure

```
farmer-app/
├── backend/
│   ├── middleware/
│   │   └── auth.js         # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js         # /signup, /login
│   │   └── farmer.js       # /profile (GET, PUT)
│   ├── db.js               # PostgreSQL connection + table init
│   ├── server.js           # Express app entry point
│   ├── .env.example        # Environment variable template
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Signup.js   # Registration form
    │   │   ├── Login.js    # Login form
    │   │   └── Profile.js  # View + Edit profile
    │   ├── api.js          # Axios API helper
    │   ├── App.js          # Main app + routing state
    │   └── App.css         # Styles
    └── package.json
```

---

## ⚙️ Setup

### 1. PostgreSQL Setup

```sql
-- In psql or pgAdmin, create the database:
CREATE DATABASE farmerdb;
-- The app will auto-create the "farmers" table on startup
```

### 2. Backend Setup

```bash
cd backend

# Copy and fill in your environment variables
cp .env.example .env
# Edit .env: set DB_PASSWORD and JWT_SECRET

npm install
npm start
# Server runs at http://localhost:5000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
# React app runs at http://localhost:3000
```

---

## 🔌 API Endpoints

| Method | Endpoint              | Auth? | Description          |
|--------|-----------------------|-------|----------------------|
| POST   | /api/auth/signup      | No    | Register new farmer  |
| POST   | /api/auth/login       | No    | Login, get JWT token |
| GET    | /api/farmer/profile   | Yes   | View profile         |
| PUT    | /api/farmer/profile   | Yes   | Update profile       |

**Auth header format:** `Authorization: Bearer <token>`

---

## 🔒 Security Features

- **Password Hashing**: bcryptjs with salt rounds = 10
- **JWT Auth**: Token expires in 7 days
- **Input Validation**: Both client-side and server-side
- **Phone Uniqueness**: Enforced at DB level (UNIQUE constraint)

---

## 🧪 Example Flow

1. Open http://localhost:3000
2. Click "Register here" → fill name, phone (10 digits), village, password
3. After signup → automatically logged in, lands on Profile page
4. Click "Edit Profile" → update name, village, or change password
5. Click "Logout" → returns to login screen
6. Login again with phone + password

---

## 📦 Tech Stack

| Layer     | Technology         |
|-----------|--------------------|
| Frontend  | React 18, Axios    |
| Backend   | Node.js, Express   |
| Database  | PostgreSQL         |
| Auth      | JWT, bcryptjs      |
