# 🎓 Course Enrollment Portal

A full-stack enterprise web application built with React JS, Express JS, and MongoDB that enables students to browse and enroll in courses, and admins to manage the course catalog — with Role-Based Access Control (RBAC).

---

## 📁 Project Structure

```
course-portal/
├── backend/                  # Express JS API server
│   ├── config/
│   │   └── db.js             # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── courseController.js
│   │   └── enrollmentController.js
│   ├── middleware/
│   │   ├── auth.js           # JWT + RBAC middleware
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Course.js
│   │   └── Enrollment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   └── enrollmentRoutes.js
│   ├── seed.js               # Database seeder
│   ├── server.js             # Entry point
│   ├── .env                  # Environment variables
│   └── package.json
│
└── frontend/                 # React JS application
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── auth/
    │   │   │   ├── Login.js
    │   │   │   └── Register.js
    │   │   ├── student/
    │   │   │   ├── BrowseCourses.js
    │   │   │   └── MyEnrollments.js
    │   │   ├── admin/
    │   │   │   ├── AdminDashboard.js
    │   │   │   ├── ManageCourses.js
    │   │   │   └── AdminStudents.js
    │   │   └── common/
    │   │       ├── Navbar.js
    │   │       ├── ProtectedRoute.js
    │   │       ├── Alert.js
    │   │       └── Loader.js
    │   ├── context/
    │   │   └── AuthContext.js  # Global auth state (Context API)
    │   ├── services/
    │   │   └── api.js          # Axios API service layer
    │   ├── styles/
    │   │   └── global.css
    │   ├── App.js
    │   └── index.js
    ├── .env
    └── package.json
```

---

## 🚀 How to Run Locally

### Prerequisites
- **Node.js** v16+ — [nodejs.org](https://nodejs.org)
- **MongoDB** — [mongodb.com/try/download](https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js)

---

### Step 1 — Start MongoDB

Make sure MongoDB is running on your machine:
```bash
# On Windows (if installed as a service, it runs automatically)
# On macOS/Linux:
mongod --dbpath /data/db
```

---

### Step 2 — Set Up the Backend

```bash
cd course-portal/backend

# Install dependencies
npm install

# Configure environment (edit .env if needed)
# Default .env contents:
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/course_portal
# JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
# JWT_EXPIRE=7d

# Seed the database with demo data
node seed.js

# Start the backend server
npm start
# For development with auto-reload:
npm run dev
```

Backend will run at: **http://localhost:5000**

---

### Step 3 — Set Up the Frontend

```bash
cd course-portal/frontend

# Install dependencies
npm install

# Start the React development server
npm start
```

Frontend will run at: **http://localhost:3000**

---

### Demo Credentials

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@portal.com       | admin123    |
| Student | student@portal.com     | student123  |

---

## 🔌 REST API Reference

### Auth Routes (`/api/auth`)

| Method | Endpoint       | Access  | Description         |
|--------|----------------|---------|---------------------|
| POST   | /register      | Public  | Register new user   |
| POST   | /login         | Public  | Login user          |
| GET    | /me            | Private | Get current user    |

### Course Routes (`/api/courses`)

| Method | Endpoint           | Access       | Description              |
|--------|--------------------|--------------|--------------------------|
| GET    | /                  | Private      | Get all active courses   |
| GET    | /:id               | Private      | Get single course        |
| GET    | /admin/all         | Admin only   | Get all courses (admin)  |
| POST   | /                  | Admin only   | Create new course        |
| PUT    | /:id               | Admin only   | Full update of course    |
| PATCH  | /:id               | Admin only   | Partial update of course |
| DELETE | /:id               | Admin only   | Delete a course          |

### Enrollment Routes (`/api/enrollments`)

| Method | Endpoint           | Access       | Description                   |
|--------|--------------------|--------------|-------------------------------|
| POST   | /                  | Student only | Enroll in a course            |
| GET    | /my                | Student only | Get my enrollments            |
| DELETE | /:courseId         | Student only | Unenroll from a course        |
| GET    | /admin/all         | Admin only   | Get all enrollments           |
| GET    | /admin/students    | Admin only   | Get all students              |

---

## ✨ Features

### Student
- Register and login with JWT authentication
- Browse all active courses with search and category filter
- View detailed course information
- Enroll in available courses (seat-limited)
- View all current enrollments
- Unenroll from courses with confirmation

### Admin
- Dashboard with statistics (courses, students, enrollments)
- Full CRUD on courses (Create, View, Edit, Delete)
- Activate/deactivate courses via PATCH
- View all registered students
- View enrollments per student

### Technical
- **RBAC** — Role-Based Access Control (student / admin)
- **JWT Authentication** — tokens stored in localStorage
- **React Context API** — global auth state management
- **Protected Routes** — role-based route guarding
- **Form Validation** — client-side and server-side
- **Proper HTTP Status Codes** — 200, 201, 400, 401, 403, 404, 409, 500
- **Meaningful API Responses** — "Record created successfully", "Record not found", etc.
- **Error Handling** — global error middleware on backend

---

## 🌐 Deployment

### Deploy Backend to Render.com (Free)

1. Push the `backend` folder to a GitHub repository
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables:
   - `MONGODB_URI` → your MongoDB Atlas connection string
   - `JWT_SECRET` → a secure random string
   - `JWT_EXPIRE` → `7d`
6. Click **Deploy**

### Deploy Frontend to Vercel (Free)

1. Push the `frontend` folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Set environment variable:
   - `REACT_APP_API_URL` → your Render backend URL (e.g. `https://your-app.onrender.com/api`)
4. Click **Deploy**

### MongoDB Atlas (Free Cloud Database)

1. Create account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Get the connection string and use it as `MONGODB_URI`

---

## 🛠 Tech Stack

| Layer    | Technology         |
|----------|--------------------|
| Frontend | React JS 18        |
| Routing  | React Router v6    |
| State    | Context API        |
| HTTP     | Axios              |
| Backend  | Node.js + Express  |
| Auth     | JWT + bcryptjs     |
| Database | MongoDB + Mongoose |
