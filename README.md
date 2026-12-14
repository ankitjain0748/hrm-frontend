# Employee Management System (Mini HRMS)

A full-stack **Mini Human Resource Management System (HRMS)** web application built to manage employee records, daily attendance tracking, leave approval workflows, and AI-powered HR assistance with Role-Based Access Control (**Admin** and **Employee**).

---

## Live Links & Demo

- **Live Frontend (Vercel):** `https://hrm-frontend-red.vercel.app/`
- **Live Backend API (Render):** `hhttps://hrm-backend-weld.vercel.app/`
- **Project Walkthrough Video:** `https://www.loom.com/share/0a1fcf8848d14ae9be8102423b928e31`

### Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@hrms.com` | `Admin@123` |
| **Employee** | `rahul@hrms.com` | `Emp@123` |

---

## Technology Stack

- **Frontend:** Next.js (App Router, JSX), Tailwind CSS
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`
- **Database & ORM:** PostgreSQL (Prisma Postgres / Neon), Prisma ORM (`v6`)
- **AI Integration:** Google Gemini API (with built-in rule-based fallback)

---

## Features & Modules Implemented

### 1. Login & Authentication (RBAC)
- Secure JWT-based authentication with password hashing via `bcryptjs`.
- Separate **Admin** and **Employee** roles protected by backend middleware (`authenticate`, `authorizeAdmin`) and frontend route guards.

### 2. Role-Based Dashboard
- **Admin Dashboard:** Total number of employees, present today, absent/half-day today, and pending leave requests.
- **Employee Dashboard:** Today's attendance status, total present days, and personal pending leave requests.

### 3. Employee Management (Admin Only)
- Add new employees (atomically creates both `User` login credentials and `Employee` HR record via Prisma `$transaction`).
- View and search employee records by name, code, or department.
- Edit/update employee profile details.
- Delete employee records (cascades cleanly to linked user, attendance, and leave records).

### 4. Attendance Management
- Employees can mark their daily attendance (`PRESENT`, `HALF_DAY`, `ABSENT`) with duplicate prevention (`@@unique([employeeId, date])`).
- Employees can view their 30-day attendance history.
- Admins can view and update daily attendance across all employees by date.

### 5. Leave Management
- Employees can apply for leave (`CASUAL`, `SICK`, `PAID`) with dates and reason.
- Employees can track their leave status (`PENDING`, `APPROVED`, `REJECTED`).
- Admins can review all leave requests and approve or reject them.

### 6. AI Integration – AI HR Assistant Chatbot
- Floating **AI HR Help** widget available inside the application.
- Answers HR policy questions (leave quota, office timings, attendance rules) using Google Gemini API with an automatic fallback handler.

---

## Database Structure (PostgreSQL + Prisma)

The PostgreSQL schema consists of **4 normalized tables**:

1. **`User`**: Authentication credentials (`id`, `email`, `passwordHash`, `role`, `createdAt`).
2. **`Employee`**: HR details (`id`, `userId` FK, `empCode`, `fullName`, `phone`, `department`, `designation`, `joiningDate`, `salary`).
3. **`Attendance`**: Daily logs (`id`, `employeeId` FK, `date`, `status`, `checkInTime`, `notes`) with a composite unique constraint on `(employeeId, date)`.
4. **`LeaveRequest`**: Leave applications (`id`, `employeeId` FK, `leaveType`, `startDate`, `endDate`, `reason`, `status`, `reviewedById` FK).

### Relationships
- `User` **1 : 1** `Employee` (`onDelete: Cascade`)
- `Employee` **1 : Many** `Attendance` (`onDelete: Cascade`)
- `Employee` **1 : Many** `LeaveRequest` (`onDelete: Cascade`)
- `User (Admin)` **1 : Many** `LeaveRequest` (`onDelete: SetNull`)

---

## API Endpoints

| Module | Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/api/health` | Public | Check server and PostgreSQL status |
| **Auth** | `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| **Auth** | `GET` | `/api/auth/me` | Logged-in | Fetch current authenticated user |
| **Dashboard** | `GET` | `/api/dashboard/stats` | Admin / Emp | Fetch role-based dashboard metrics |
| **Employees** | `GET` | `/api/employees` | Admin | List all employees |
| **Employees** | `POST` | `/api/employees` | Admin | Create user + employee atomically |
| **Employees** | `PUT` | `/api/employees/:id` | Admin | Update employee details |
| **Employees** | `DELETE` | `/api/employees/:id` | Admin | Delete employee and linked user |
| **Attendance** | `POST` | `/api/attendance/mark` | Emp / Admin | Mark or update daily attendance |
| **Attendance** | `GET` | `/api/attendance` | Admin / Emp | Daily team view (Admin) or personal history |
| **Leaves** | `POST` | `/api/leaves` | Employee | Apply for leave |
| **Leaves** | `GET` | `/api/leaves` | Admin / Emp | All requests (Admin) or own requests |
| **Leaves** | `PATCH` | `/api/leaves/:id/status` | Admin | Approve or reject a leave request |
| **AI** | `POST` | `/api/ai/hr-chat` | Logged-in | AI HR policy assistant |
| **Seed** | `POST` | `/api/seed/bulk` | Setup | Bulk populate sample data across all tables |

---

## Local Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

### 2. Backend Setup (`hrm-backend/`)
```bash
cd hrm-backend
npm install
```

Create a `.env` file in `hrm-backend/`:
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/mini_hrms?schema=public"
JWT_SECRET="your_super_secret_jwt_key"
PORT=5000
FRONTEND_URL="http://localhost:3000"
GEMINI_API_KEY="optional_gemini_api_key"
```

Run Prisma migrations and start the backend server:
```bash
npx prisma migrate dev --name init
npm run dev
```

*(Optional)* Seed sample users, attendance, and leaves:
```bash
npx prisma db seed
# Or send sample JSON to POST http://localhost:5000/api/seed/bulk
```

### 3. Frontend Setup (`hrm-frontend/`)
```bash
cd ../hrm-frontend
npm install
```

Create a `.env.local` file in `hrm-frontend/`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend server:
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Project Management & Team Leadership

### 1. Dividing the Project Among 3 Developers
To enable parallel development without merge conflicts, responsibilities are divided cleanly by domain:

- **Developer 1 (Backend & Database Lead):**
  - **Responsibilities:** PostgreSQL & Prisma schema design, database migrations, JWT authentication + RBAC middleware, REST APIs for Employees, Attendance, and Leaves, plus API documentation.
- **Developer 2 (Frontend Lead – Auth, Layout & Employee Module):**
  - **Responsibilities:** Next.js setup, API fetch wrapper, Login & protected route guards, responsive Sidebar navigation, role-based Dashboard cards, and Employee Management CRUD UI.
- **Developer 3 (Frontend & AI Integration):**
  - **Responsibilities:** Attendance marking & daily tracker UI, Leave application & Admin approval UI, AI HR Chatbot widget + Gemini API integration, cross-device responsiveness, and deployment (Vercel & Render).

### 2. Tracking Progress & Managing Deadlines
- **Task Tracking:** Managed using a **GitHub Projects / Jira** board (*To Do → In Progress → In Review → Done*) with small, daily deliverable tickets.
- **Git Branching Strategy:** `main` ← `dev` ← `feature/<module>` with mandatory Pull Request reviews before merging.
- **API Contract First:** Freeze API request/response JSON schemas on Day 1 so Frontend and Backend teams can work independently.
- **Daily Standups:** 15-minute daily syncs to track progress, unblock dependencies, and keep deadlines on schedule.

### 3. Estimated Timeline (7-Day Production Sprint)
- **Day 1:** Requirement breakdown, DB schema design, API contract freeze, and repository setup.
- **Day 2–3:** Backend Auth + CRUD APIs, Frontend layout, Login, and Dashboard implementation.
- **Day 4–5:** Attendance & Leave Management integration + AI HR Chatbot feature.
- **Day 6:** End-to-end testing, RBAC edge-case checks, and responsive UI polish.
- **Day 7:** Cloud deployment (Vercel + Render + PostgreSQL), documentation, and final QA.