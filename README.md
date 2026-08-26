# Smart School Attendance & Student Management System

A full-stack web application built with the **MERN Stack** (MongoDB, Express.js, React, Node.js) for managing school attendance and student records. Features include role-based access (Admin/Teacher), dashboard statistics, student CRUD operations, daily attendance marking, and attendance history tracking.

---

## 💻 Open as a Standalone VS Code Project

This folder is **fully self-contained** — you can open it directly in VS Code as its own workspace:

```bash
code L5_practical_Exam
```

Or launch VS Code → **File → Open Folder…** → choose the `L5_practical_Exam` folder.

Then open the integrated terminal (Ctrl+` or ⌃` on Mac) inside VS Code and run:

```bash
npm install
npm run dev
```

Both servers will start inside the VS Code terminal — no extra windows needed.

---

## ⚡️ 2-Command Quick Start (TL;DR)

Just open a terminal inside the `L5_practical_Exam` folder and run **exactly these two commands**:

```bash
npm install
npm run dev
```

That's it. No other commands are needed.

- `npm install` → installs **all** dependencies (root, backend, and frontend — in that order, automatically)
- `npm run dev` → starts **both servers simultaneously** using one terminal:
  - 🔵 Backend API running on `http://localhost:5000`
  - 🟢 Frontend web UI running on `http://localhost:5173`

Then open your browser → **http://localhost:5173** 🚀

> 💡 **Prerequisites first (before running those two commands):** You just need [Node.js 18+](https://nodejs.org/) and [MongoDB](https://www.mongodb.com/try/download/community) installed. See [Prerequisites](#-prerequisites-what-you-need-installed-first) below for details.

> 👤 **Default login accounts** (after running `npm run seed` — optional):
> - Admin: `admin@example.com` / `password123`
> - Teacher: `teacher@example.com` / `password123`

---

## 📁 Project Structure (Complete Overview)

### Folder Layout (What you see when you open `L5_practical_Exam`)
```
L5_practical_Exam/
├── frontend/                          # 🎨 Client (React + Vite + Tailwind)
├── backend/                           # ⚙️ Server (Node + Express + MongoDB)
└── README.md                          # This file — all instructions
```

> ℹ️ **Note:** Files like `package.json`, `package-lock.json`, `.gitignore`, and `node_modules/` are required by npm for the 1-command install + run flow. On macOS they are set as **Finder-hidden** so only the 3 items above appear in the Finder GUI. They are still fully accessible in the Terminal (type `ls -la` to see them).

### Full Structure with Every File

```
L5_practical_Exam/
│
├── README.md                          # This file - all instructions here
├── package.json                       # Root-level scripts (postinstall + concurrently dev)
├── package-lock.json
├── node_modules/                      # Root deps (only: concurrently)
├── .gitignore
│
├── backend/                           # ⚙️ SERVER-SIDE (Node.js + Express + MongoDB)
│   ├── server.js                      # Entry point - starts Express server
│   ├── package.json                   # Backend dependencies
│   ├── package-lock.json
│   ├── .env                           # Environment variables (KEEP SECRET)
│   ├── .env.example                   # Template for .env (safe to share)
│   │
│   ├── config/
│   │   └── db.js                      # MongoDB connection setup
│   │
│   ├── models/                        # Database schemas (Mongoose)
│   │   ├── User.js                    # Admin/Teacher user accounts
│   │   ├── Student.js                 # Student records
│   │   └── Attendance.js              # Attendance entries
│   │
│   ├── controllers/                   # Business logic / request handlers
│   │   ├── authController.js          # Register, Login, Get Profile
│   │   ├── studentController.js       # Create, Read, Update, Delete students
│   │   ├── attendanceController.js    # Mark & retrieve attendance
│   │   └── dashboardController.js     # Statistics for dashboard
│   │
│   ├── routes/                        # API endpoint definitions
│   │   ├── authRoutes.js              # /api/auth/*
│   │   ├── studentRoutes.js           # /api/students/*
│   │   ├── attendanceRoutes.js        # /api/attendance/*
│   │   └── dashboardRoutes.js         # /api/dashboard/*
│   │
│   ├── middleware/                    # Request interceptors
│   │   ├── authMiddleware.js          # JWT token verification (protect)
│   │   ├── roleMiddleware.js          # Role-based access (admin only)
│   │   └── errorMiddleware.js         # 404 & global error handler
│   │
│   ├── utils/
│   │   └── generateToken.js           # JWT token generator
│   │
│   ├── seeders/
│   │   └── seed.js                    # Populate DB with sample data
│   │
│   └── tests/                         # Jest + Supertest test suite
│       ├── app.test.js
│       ├── run_acceptance.js
│       └── setup.js
│
└── frontend/                          # 🎨 CLIENT-SIDE (React + Vite + Tailwind)
    ├── package.json                   # Frontend dependencies
    ├── package-lock.json
    ├── vite.config.js                 # Vite build tool config (proxy + port)
    ├── tailwind.config.js             # Tailwind CSS configuration
    ├── postcss.config.js              # PostCSS config for Tailwind
    ├── index.html                     # HTML entry point
    │
    ├── src/
    │   ├── main.jsx                   # React app bootstrap (entry)
    │   ├── App.jsx                    # Route definitions (React Router)
    │   ├── index.css                  # Global styles + Tailwind directives
    │   │
    │   ├── components/                # Reusable UI pieces
    │   │   ├── Layout.jsx             # Main layout (Navbar + Sidebar + Content)
    │   │   ├── Navbar.jsx             # Top navigation bar
    │   │   ├── Sidebar.jsx            # Side menu navigation
    │   │   ├── ProtectedRoute.jsx     # Guards pages behind login
    │   │   ├── EmptyState.jsx         # "No data" placeholder
    │   │   ├── Loading.jsx            # Spinner / loading indicator
    │   │   └── Toaster.jsx            # Toast notifications
    │   │
    │   ├── pages/                     # Full-page views (routes)
    │   │   ├── Login.jsx              # Login form (public)
    │   │   ├── Register.jsx           # Registration form (public)
    │   │   ├── Dashboard.jsx          # Stats overview (protected)
    │   │   ├── Students.jsx           # Student list table (protected)
    │   │   ├── AddStudent.jsx         # Create student (admin only)
    │   │   ├── EditStudent.jsx        # Edit student (admin only)
    │   │   ├── Attendance.jsx         # Mark today's attendance (protected)
    │   │   ├── AttendanceHistory.jsx  # View past attendance (protected)
    │   │   └── Profile.jsx            # User profile page (protected)
    │   │
    │   ├── context/                   # React Context (global state)
    │   │   ├── AuthContext.jsx        # User auth state (login, user, logout)
    │   │   └── UIContext.jsx          # UI state (toast notifications)
    │   │
    │   ├── services/
    │   │   └── api.js                 # Axios instance (base URL + interceptors)
    │   │
    │   └── utils/
    │       └── helpers.js             # Shared helper functions
    │
    └── dist/                          # Built production files (after `npm run build`)
        ├── index.html
        └── assets/
            ├── index-*.js
            └── index-*.css
```

---

## 🛠️ Technology Stack

### Backend (`/backend`)
| Tool | Purpose |
|------|---------|
| **Node.js** | JavaScript runtime for the server |
| **Express.js** | Web framework for building APIs |
| **MongoDB** | NoSQL database (via Mongoose ODM) |
| **Mongoose** | MongoDB object modeling for Node.js |
| **JWT (jsonwebtoken)** | Secure authentication tokens |
| **bcryptjs** | Password hashing (never store plain text!) |
| **CORS** | Allow frontend to talk to backend |
| **Helmet** | Security HTTP headers |
| **express-rate-limit** | Prevent brute-force attacks |
| **dotenv** | Load environment variables from `.env` |
| **Nodemon** (dev) | Auto-restart server on file changes |
| **Jest + Supertest** (dev) | API testing framework |

### Frontend (`/frontend`)
| Tool | Purpose |
|------|---------|
| **React 18** | UI library (component-based) |
| **Vite** | Lightning-fast dev server & build tool |
| **React Router DOM v6** | Client-side routing (pages) |
| **Axios** | HTTP client for calling backend APIs |
| **Tailwind CSS 3** | Utility-first CSS framework |
| **PostCSS + Autoprefixer** | CSS processing for Tailwind |

### Root Level
| Tool | Purpose |
|------|---------|
| **concurrently** | Run backend & frontend at the same time with 1 command |

---

## ✅ Prerequisites (What You Need Installed FIRST)

Before doing anything, install these on your computer:

### 1. Node.js & npm (Required)
- **Download**: https://nodejs.org/
- **Version**: Node.js 18+ (LTS recommended)
- **Check installation** (open Terminal/Command Prompt):
  ```bash
  node --version
  npm --version
  ```

### 2. MongoDB (Required - the Database)
Choose **ONE** option:

#### 🅰️ Local MongoDB (Recommended for beginners)
- **Download MongoDB Community Server**: https://www.mongodb.com/try/download/community
- Install with default settings
- **On Mac**: You can also use Homebrew: `brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community`
- **On Windows**: Install and run "MongoDB Compass" to verify it's working

#### 🅱️ MongoDB Atlas (Cloud - no installation needed)
- Go to https://www.mongodb.com/atlas/database
- Create a free account → Build a free cluster
- Get your connection string (looks like: `mongodb+srv://user:pass@cluster0.mongodb.net/...`)

### 3. Code Editor (Recommended)
- **Visual Studio Code**: https://code.visualstudio.com/ (free, great for MERN)

---

## 🚀 Step-by-Step Setup & Installation

### Step 1: Open the Project in your Terminal
```bash
cd /Users/clinton/Desktop/L5_practical_Exam
```
(Or wherever you saved this project folder)

### Step 2: Install ALL Dependencies (One Command)
Just run **`npm install`** from the root folder. It installs **everything** in the correct order, automatically:

```bash
npm install
```

> 💡 **What `npm install` does automatically:**
> 1. Installs the **root-level** dependency (just `concurrently` — used to run both servers in 1 terminal)
> 2. Triggers the **`postinstall`** hook (defined in root `package.json`), which runs:
>    - `npm install --prefix backend` → installs all **backend** dependencies
>    - `npm install --prefix frontend` → installs all **frontend** dependencies
>
> (If you ever need to manually re-install just one part, the scripts are also exposed separately: `npm run install:backend` and `npm run install:frontend`. `npm run install-all` is also kept as an explicit alias.)

### Step 3: Set Up Environment Variables
#### Backend `.env` file
- Open `/backend/.env` (it should already exist)
- If it doesn't exist, copy `.env.example` and rename it to `.env`
- Verify/update these values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smart_school_attendance
JWT_SECRET=change_this_secret_to_a_long_random_string
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

| Variable | Explanation |
|----------|-------------|
| `PORT` | Port the backend server runs on |
| `MONGO_URI` | **IMPORTANT!** Your MongoDB connection string. Use the local one above for local MongoDB, or paste your Atlas connection string if using cloud. |
| `JWT_SECRET` | A random secret string used to sign authentication tokens. Change this to something random in production! |
| `CLIENT_URL` | The URL of your frontend (for CORS) |
| `NODE_ENV` | `development` or `production` |

### Step 4: Seed the Database (Optional but Highly Recommended)
This creates **sample data** (2 users + 20 students + attendance records) so you can log in immediately:
```bash
npm run seed
```

> 🧑‍💼 **Default accounts created:**
> | Role | Email | Password |
> |------|-------|----------|
> | **Admin** | `admin@example.com` | `password123` |
> | **Teacher** | `teacher@example.com` | `password123` |

> ⚠️ Running the seed command **deletes all existing data** first!

---

## ▶️ How to Start the Servers

### ✨ Option 1: One Command (PRIMARY & RECOMMENDED)
From the **root** folder (`L5_practical_Exam/`):

```bash
npm run dev
```

That single command starts **both servers at the same time** in the same terminal window via `concurrently`. Output is color-coded:

- 🔵 `[BACKEND]`  → Express + MongoDB on `http://localhost:5000`
- 🟢 `[FRONTEND]` → Vite + React on `http://localhost:5173`

Now open **http://localhost:5173** in your browser. Done!

> 💡 **How it works:** The script uses `concurrently -n BACKEND,FRONTEND -c blue.bold,green.bold -k "npm:server" "npm:client"`. The `-k` flag ensures that stopping the command (Ctrl+C) kills *both* servers cleanly.

---

### Option 2: Start Separate Terminals (Good for debugging)
**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```
→ Server running on `http://localhost:5000`

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
→ Open `http://localhost:5173` in your browser

---

### Option 3: Start in Production Mode
#### First, build the frontend:
```bash
cd frontend
npm run build
```
This creates the `/frontend/dist` folder with optimized production files.

#### Then start the backend (without Nodemon):
```bash
cd backend
npm start
```

---

## 🔐 User Roles & Permissions

| Feature | Admin | Teacher |
|---------|-------|---------|
| Login / Register | ✅ | ✅ |
| View Dashboard | ✅ | ✅ |
| View Students | ✅ | ✅ |
| Add Student | ✅ | ❌ |
| Edit Student | ✅ | ❌ |
| Delete Student | ✅ | ❌ |
| Mark Attendance | ✅ | ✅ |
| View Attendance History | ✅ | ✅ |
| View / Edit Profile | ✅ | ✅ |

---

## 🧭 Frontend Pages (What You'll See)

After logging in, you can access:

| URL | Page | Who can use |
|-----|------|-------------|
| `/login` | Login page | Public (everyone) |
| `/register` | Register page | Public (everyone) |
| `/dashboard` | Overview with stats cards | Any logged-in user |
| `/students` | List of all students | Any logged-in user |
| `/students/add` | Create a new student | Admin only |
| `/students/edit/:id` | Edit a student | Admin only |
| `/attendance` | Mark attendance for today | Any logged-in user |
| `/attendance/history` | View past attendance records | Any logged-in user |
| `/profile` | View & edit your profile | Any logged-in user |

---

## 🌐 Backend API Endpoints

All API routes start with: **`http://localhost:5000/api`**

### 🔑 Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Create a new user (teacher) | None |
| POST | `/login` | Login and get JWT token | None |
| GET | `/me` | Get current logged-in user info | 🔒 Required |

### 👨‍🎓 Students (`/api/students`)
| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| GET | `/` | Get all students | 🔒 | Any |
| POST | `/` | Create a student | 🔒 | Admin |
| GET | `/:id` | Get one student by ID | 🔒 | Any |
| PUT | `/:id` | Update a student | 🔒 | Admin |
| DELETE | `/:id` | Delete a student | 🔒 | Admin |

### ✅ Attendance (`/api/attendance`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all attendance | 🔒 |
| POST | `/` | Create single attendance entry | 🔒 |
| POST | `/bulk` | Create multiple attendance entries | 🔒 |
| GET | `/date/:date` | Get attendance for a specific date | 🔒 |
| GET | `/student/:studentId` | Get attendance history for one student | 🔒 |

### 📊 Dashboard (`/api/dashboard`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get dashboard statistics (totals, counts) | 🔒 |

> 🔒 **Auth Required**: Send JWT token in request headers as:
> ```
> Authorization: Bearer <your_token_here>
> ```

---

## 📂 Database Models (Collections)

### 1. **Users** collection (`users`)
Admins and Teachers who can log into the system.
```
{
  _id:      ObjectId (auto)
  name:     String (required)
  email:    String (required, unique, valid email format)
  password: String (required, min 6 chars, hashed with bcrypt)
  role:     String  ["admin" | "teacher"], default: "teacher"
  createdAt: Date (auto)
  updatedAt: Date (auto)
}
```

### 2. **Students** collection (`students`)
Student records managed by admins.
```
{
  _id:        ObjectId (auto)
  studentId:  String (required, unique, uppercase, e.g. "ST001")
  firstName:  String (required)
  lastName:   String (required)
  gender:     String (required) ["Male" | "Female" | "Other"]
  className:  String (required, e.g. "L5 SOD")
  phone:      String (optional)
  createdAt:  Date (auto)
  updatedAt:  Date (auto)
}
```

### 3. **Attendance** collection (`attendances`)
Daily attendance records per student.
```
{
  _id:        ObjectId (auto)
  student:    ObjectId (required, ref → Student)
  date:       Date (required)
  status:     String (required) ["Present" | "Absent" | "Late"]
  recordedBy: ObjectId (required, ref → User)
  createdAt:  Date (auto)
  updatedAt:  Date (auto)
}
```
> 📝 Unique index: One attendance entry per student per day.

---

## 🧪 Running Tests (Backend)

The project includes a Jest + Supertest test suite for the API.

From the **root** folder:
```bash
npm run test
```

Or from the `backend/` folder:
```bash
cd backend
npm test
```

---

## 🛠️ Available NPM Scripts (Quick Reference)

### Root folder scripts (run from `L5_practical_Exam/`)
| Command | What it does |
|---------|-------------|
| `npm install` | **Install everything** — root deps, then auto-runs `install:backend` + `install:frontend` via postinstall hook |
| `npm run postinstall` | Auto-runs after `npm install` — triggers backend & frontend installs |
| `npm run install:backend` | Install only backend dependencies (runs `npm install --prefix backend`) |
| `npm run install:frontend` | Install only frontend dependencies (runs `npm install --prefix frontend`) |
| `npm run install-all` | Manual alias for: install backend + frontend |
| **`npm run dev`** | **⭐️ Start BOTH servers together** (concurrently: BACKEND on 5000 + FRONTEND on 5173) |
| `npm run server` | Start backend only (dev mode with nodemon) |
| `npm run client` | Start frontend only (dev mode with vite) |
| `npm run seed` | Seed database with sample data (admin, teacher, 20 students, attendance) |
| `npm run test` | Run backend test suite (Jest + Supertest) |

### Backend folder scripts
| Command | What it does |
|---------|-------------|
| `npm start` | Start backend (production mode, plain node) |
| `npm run dev` | Start backend (dev mode, auto-restart with nodemon) |
| `npm run seed` | Seed sample data into MongoDB |
| `npm test` | Run Jest test suite |

### Frontend folder scripts
| Command | What it does |
|---------|-------------|
| `npm run dev` | Start Vite dev server (hot reload) |
| `npm run build` | Build production files → `/frontend/dist` |
| `npm run preview` | Preview the production build locally |

---

## 🆘 Common Problems & Troubleshooting

### ❌ Problem: Backend fails to start with "MongoDB connection error"
**Fix:**
- Make sure MongoDB is **running** locally
  - Mac: `brew services list` → look for `mongodb-community: started`
  - Windows: Check Services → "MongoDB Server" status
- Or update `MONGO_URI` in `/backend/.env` to your MongoDB Atlas connection string

### ❌ Problem: Port 5000 or 5173 is already in use
**Fix:**
- Kill whatever is using the port, or:
- Change `PORT` in `/backend/.env` to something else (e.g. 5001)
- Change `server.port` in `/frontend/vite.config.js` (e.g. 5174)
- **Important:** Also update the `proxy` target in `vite.config.js` if you changed backend port!

### ❌ Problem: CORS error / frontend can't call backend API
**Fix:**
- Verify `CLIENT_URL` in `/backend/.env` matches your frontend URL (default: `http://localhost:5173`)
- Verify the `proxy` in `/frontend/vite.config.js` points to correct backend port
- Restart both servers after changing `.env`

### ❌ Problem: "Cannot find module" errors after cloning
**Fix:**
```bash
# Make sure you installed dependencies!
npm install
```
(This installs everything — root, backend, and frontend.)

> 💡 If only one side is broken, you can reinstall selectively:
> - Backend only: `npm run install:backend`
> - Frontend only: `npm run install:frontend`

### ❌ Problem: Login fails with "Invalid credentials" even after seed
**Fix:**
- Make sure you ran `npm run seed`
- Check the exact email and password:
  - `admin@example.com` / `password123`
  - `teacher@example.com` / `password123`
- Note: passwords are **case-sensitive**

### ❌ Problem: Changes to backend code aren't reflected
**Fix:**
- Make sure you ran backend with `npm run dev` (not `npm start`)
- `nodemon` auto-restarts on file changes; `node server.js` does NOT

---

## 🗺️ Development Workflow (Step by Step - For Beginners)

If you want to continue developing / adding features, here's the typical flow:

### Adding a new feature (e.g. "Parent Contact" field for students)
1. **Backend - Model**: Update `/backend/models/Student.js` → add the new field
2. **Backend - Controller**: Update `/backend/controllers/studentController.js` → handle the new field in create/update
3. **Backend - Route**: Routes are probably fine (they already use the controller)
4. **Frontend - Form**: Update `/frontend/src/pages/AddStudent.jsx` and `EditStudent.jsx` → add input field
5. **Frontend - Table**: Update `/frontend/src/pages/Students.jsx` → show the new column
6. **Test!** Start both servers with `npm run dev` and try it out

### Adding a new page (e.g. "Reports" page)
1. **Frontend - Page**: Create `/frontend/src/pages/Reports.jsx`
2. **Frontend - Route**: Add route in `/frontend/src/App.jsx`
3. **Frontend - Sidebar**: Add menu link in `/frontend/src/components/Sidebar.jsx`
4. **Backend (if needed)**: Add route, controller logic, and model as above

---

## 📝 License

MIT License - Free to use and modify.

---

## 🎉 That's It!

You should now be able to:
1. ✅ Understand what every file and folder does
2. ✅ **Install everything with one command** → `npm install`
3. ✅ Configure MongoDB and environment variables
4. ✅ Seed sample data and log in (optional: `npm run seed`)
5. ✅ **Start both servers with one command** → `npm run dev`
6. ✅ Debug common issues
7. ✅ Know how to add new features

### 🎯 The Exact Flow (Every Time)

```bash
cd L5_practical_Exam
npm install        # install all deps (root → backend → frontend, auto)
npm run dev        # start backend:5000 + frontend:5173 in 1 terminal
```

**Open your browser and visit → http://localhost:5173** 🚀
