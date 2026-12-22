# FixIt – Service Booking and Management Platform

FixIt is a full-stack MERN service marketplace connecting customers who need household services with verified professionals who provide them.

> **Important Note:** FixIt does **not** include any online payment gateway. Customers view estimated service pricing when booking, and professionals view estimated earnings derived from completed bookings.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios, Lucide React, React Hot Toast, Recharts
- **Backend:** Node.js, Express.js, JWT (HttpOnly cookies), bcryptjs, Multer
- **Database:** MongoDB with Mongoose ODM

## Project Structure

```
FIXIT/
├── backend/
│   ├── config/         # MongoDB connection
│   ├── constants/      # Service categories, days, booking transitions
│   ├── controllers/    # Route handlers (auth, customer, professional, service, booking, review, admin)
│   ├── middleware/     # JWT auth, role authorization, error handling, Multer uploads
│   ├── models/         # Mongoose schemas (User, ProfessionalProfile, Service, Booking, Review, SavedProfessional)
│   ├── routes/         # Express API routes
│   ├── uploads/        # Uploaded images and attachments
│   ├── utils/          # Token cookie helper & database seed script
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable UI, layout, customer & professional modals
│   │   ├── context/    # AuthContext
│   │   ├── pages/      # Public, Auth, Customer, Professional, and Admin pages
│   │   ├── services/   # Configured Axios instance
│   │   ├── utils/      # Constants and formatters
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Setup & Running Locally

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB running locally (e.g. `mongodb://127.0.0.1:27017`) or MongoDB Atlas URI

### 1. Backend Setup

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and update values if needed:

```env
MONGO_URI=mongodb://127.0.0.1:27017/fixit
JWT_SECRET=replace_with_a_strong_random_secret_key
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Seed demo data (8 service categories, 8 approved professionals + 1 pending professional, 16 services, 2 customers, 1 admin, sample bookings & reviews):

```bash
npm run seed
```

Start the backend development server:

```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` and `/uploads` requests to `http://localhost:5000`.

## Demo Login Credentials

All demo accounts created by `npm run seed` use password: `Password123!`

| Role | Email | Portal |
| :--- | :--- | :--- |
| **Customer 1** | `ananya@fixit.in` | `/login/customer` |
| **Customer 2** | `rohan@fixit.in` | `/login/customer` |
| **Professional (Approved)** | `rajesh.plumbing@fixit.in` | `/login/professional` |
| **Professional (Approved)** | `priya.cleaning@fixit.in` | `/login/professional` |
| **Professional (Pending)** | `neha.pending@fixit.in` | `/login/professional` |
| **Admin** | `admin@fixit.in` | `/login/admin` |

## Core Booking & Verification Workflow

1. **Professional Onboarding:** Professionals register at `/register/professional` with status `Pending`, complete their profile, and create services.
2. **Admin Verification:** Admins sign in at `/login/admin` and approve/reject pending professionals at `/admin/verification`. Only `Approved` and `isAvailable` professionals appear in public search and receive bookings.
3. **Booking Lifecycle:**
   - Customer searches and books an active service (`Pending`).
   - Conflict prevention ensures the same professional cannot be double-booked for the same date and time slot.
   - Professional accepts (`Accepted`) or rejects (`Rejected`) the request.
   - Customer can cancel eligible (`Pending` / `Accepted`) bookings (`Cancelled`).
   - Professional advances accepted jobs to `In Progress` and then `Completed`.
   - Customer submits one review per `Completed` booking, which updates the professional's average rating.
