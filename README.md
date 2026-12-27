# TaskFlow — Online To-Do & Task Management Application

A full-stack, responsive Online To-Do & Task Management SaaS web application built with **React**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB / Mongoose**.

---

## Features

- **User Authentication & Security**: Registration, login, logout, bcrypt password hashing, JWT authentication middleware, protected routes, strict per-user data isolation, and input sanitization.
- **Interactive Dashboard**: Real-time statistics cards (Total, Completed, Pending, In Progress, Overdue, Completion %), SVG completion donut & category/priority breakdown charts, recent tasks, and upcoming deadlines.
- **Full Task CRUD**: Create, read, edit, delete (with confirmation dialog), quick-complete toggle, and inline status switching.
- **Task Organization & Filtering**: Views for All Tasks, Today's Tasks, Upcoming Tasks, Pending Tasks, Completed Tasks, Overdue Tasks, High Priority Tasks, and Category boards (`Personal`, `Work`, `Education`, `Projects`, `Other`).
- **Search, Filter & Sorting**: Search by title, filter by status, priority, category, and due date, and sort by newest, oldest, due date, or priority — all backed by MongoDB queries.
- **Task Reminders & Notifications**: Overdue and due-soon (48h) alert banners, navbar reminder popover, and toast notifications on actions.
- **User Profile Management**: View account details, update name/email/bio, change password securely, and log out.

---

## Technology Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router v7, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, Helmet, CORS, express-rate-limit, bcryptjs, jsonwebtoken
- **Database:** MongoDB, Mongoose

---

## Project Structure

```text
online-to-do/
├── backend/
│   ├── config/          # Environment & MongoDB connection setup
│   ├── controllers/     # Request/response handlers
│   ├── middleware/      # JWT auth, input validation, centralized error handling
│   ├── models/          # Mongoose User & Task schemas
│   ├── routes/          # Express REST API routes
│   ├── services/        # Business logic & database queries
│   ├── tests/           # Automated API & database integration tests
│   ├── utils/           # Helpers, ApiError, token generator, validators
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/      # Logo & static assets
│   │   ├── components/  # Common, layout, dashboard, and task UI components
│   │   ├── context/     # AuthContext & ToastContext
│   │   ├── hooks/       # useAuth, useToast, useDebounce
│   │   ├── pages/       # Auth, Dashboard, Tasks, Categories, Profile, 404
│   │   ├── services/    # Axios client & API service modules
│   │   ├── utils/       # Constants, date formatters, form validators
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

---

## REST API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Authenticate user and receive JWT
- `GET /api/auth/profile` — Get authenticated user's profile *(Protected)*
- `PUT /api/auth/profile` — Update profile details or change password *(Protected)*

### Tasks (`/api/tasks`) *(All Protected)*
- `GET /api/tasks/dashboard/stats` — Get dashboard metrics, category/priority breakdown, recent & upcoming tasks
- `POST /api/tasks` — Create a new task
- `GET /api/tasks` — List user's tasks (supports `search`, `status`, `priority`, `category`, `dueDate`, `view`, `sortBy`)
- `GET /api/tasks/:id` — Get a specific task owned by the user
- `PUT /api/tasks/:id` — Update a task
- `PATCH /api/tasks/:id/status` — Update task status (`Pending`, `In Progress`, `Completed`)
- `DELETE /api/tasks/:id` — Delete a task

### Health Check
- `GET /api/health` — Verify API server status

---

## Local Setup & Running Instructions

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** (either [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally on `mongodb://127.0.0.1:27017` or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/online_todo_app
USE_IN_MEMORY_DB=false
JWT_SECRET=your_strong_random_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Quick Demo Without Local MongoDB:** If you do not have MongoDB installed yet, set `USE_IN_MEMORY_DB=true` in `backend/.env` to start a local persistent embedded MongoDB instance automatically.

Start the backend server:
```bash
npm run dev
# or for production:
npm start
```

The API will run at `http://localhost:5000`.

### 2. Frontend Setup

Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env` if needed (when running locally with Vite's dev proxy, `/api` or `http://localhost:5000/api` works):
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Running Automated Tests

The backend includes an automated integration test suite covering authentication, validation, CRUD, ownership isolation, search/filter/sort, dashboard statistics, error handling, and database persistence across restarts:

```bash
cd backend
npm test
```

To verify the frontend production bundle:
```bash
cd frontend
npm run build
```

---

## Free Deployment Guide

You can deploy the entire stack for free without a custom domain:

1. **Database — MongoDB Atlas (Free M0 Tier)**
   - Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
   - Create a database user and allow network access (`0.0.0.0/0` for cloud hosting).
   - Copy the connection string (`mongodb+srv://...`).

2. **Backend — Render (Free Web Service)**
   - Connect your GitHub repository to [Render](https://render.com/).
   - Set **Root Directory** to `backend`.
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - Add environment variables:
     - `NODE_ENV=production`
     - `MONGO_URI=<your-atlas-connection-string>`
     - `JWT_SECRET=<strong-32+-char-random-secret>`
     - `JWT_EXPIRES_IN=7d`
     - `CLIENT_URL=<your-vercel-frontend-url>`

3. **Frontend — Vercel (Free Hobby Tier)**
   - Import the repository in [Vercel](https://vercel.com/).
   - Set **Root Directory** to `frontend`.
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - Add environment variable:
     - `VITE_API_URL=https://<your-render-backend>.onrender.com/api`
   - `frontend/vercel.json` handles SPA client-side routing automatically.
