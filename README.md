# DevDesk

DevDesk is a full-stack **MERN** (MongoDB, Express, React, Node.js) developer task, project, and issue management platform built as a software engineering project for the **Frigga Cloud Software Developer Intern** assessment.

It combines secure unified authentication (Email/Password + 6-digit Email OTP + Google OAuth 2.0 + Password Reset), role-aware project and task collaboration, a drag-and-drop Kanban board, an analytics dashboard, user profile management, and flat-workspace Razorpay Test Mode billing.

> **Live Demo (Vercel):** https://devdesk-frigga-cloud.vercel.app · **API (Render):** https://devdesk-friggacloud.onrender.com (`GET /api/health`)
---

## Problem Statement

Small engineering teams often juggle spreadsheets, chat threads, and disconnected issue trackers to manage sprints, bugs, and project ownership. DevDesk provides a single lightweight workspace where teams can:

- Authenticate securely with verified email identities (Email OTP or Google OAuth 2.0).
- Create projects, invite existing team members, and enforce owner/member permissions.
- Track tasks and bug reports across list views and a visual Kanban board.
- Collaborate with task-level comments and monitor delivery health on a live dashboard.
- Upgrade workspace capacity with transparent flat-rate INR passes via Razorpay.

---

## Feature Status Overview

| Feature | Status | Notes |
| --- | --- | --- |
| Marketing Home Page & Pricing | **Implemented** | Hero, workflow/telemetry sections, pricing cards, footer, 404 page |
| Email/Password Registration & Login + 6-Digit Email OTP | **Implemented** | Persistent OTP limits, 10-min expiry, 60-sec resend cooldown, SMTP via Nodemailer |
| Unified Google OAuth 2.0 + Explicit Account Linking | **Implemented** | Stateless HMAC-signed `state` cookie, never auto-links unverified local emails |
| Forgot Password & Reset Password | **Implemented** | 15-min expiring token; generic response for Google-only accounts |
| Profile Management (Name, Avatar, Cover Banner) | **Implemented** | Base64/HTTP(S) image validation; client-side canvas compression |
| Project Management (CRUD + Member Management) | **Implemented** | Owner-only edits/deletes/member management; safe delete check when tasks exist |
| Task & Bug Management (CRUD, Search, Filter, Sort) | **Implemented** | Filter by project, status, priority, assignee, keyword (escaped regex), sort |
| Kanban Board | **Implemented** | Visual status columns (`Todo`, `In Progress`, `In Review`, `Completed`) |
| Task Comments | **Implemented** | List/add comments for project members; author-only deletion; cascade on task delete |
| Analytics Dashboard | **Implemented** | Project/task KPIs, status distribution, recent activity, paid-plan insights gating |
| Razorpay One-Time Workspace Plans & Webhooks | **Implemented (Test Mode)** | Server-priced INR orders, Checkout HMAC verify, idempotent webhooks, plan limits |
| Live SMTP & Live Razorpay Dashboard Verification | **Partially Implemented** | Automated tests use stubs/mocks; real external provider walkthrough pending |
| Cloud Object Storage (e.g., Cloudinary/S3) for Images | **Planned** | Currently stored as validated data URLs (up to ~2 MB) or HTTP(S) URLs |
| Automated Frontend Tests (Vitest/Playwright) | **Planned** | Backend has 50 automated tests; frontend currently relies on ESLint + Vite build |
| Audit Logs, CSV Export & SAML SSO | **Planned** | Not yet implemented as backend APIs |

---

## Tech Stack

### Frontend (`client/`)
- **React 19** & **Vite 6**
- **React Router DOM 7** (protected/public route guards)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Axios** (`withCredentials: true` for HTTP-only cookies)
- **React Hook Form** + **Zod** (`@hookform/resolvers`)
- **ESLint 9** & **Prettier 3**

### Backend (`server/`)
- **Node.js (ES Modules)** & **Express 4**
- **MongoDB** & **Mongoose 8**
- **JWT (`jsonwebtoken`)** & **bcrypt** (HTTP-only cookie + Bearer header support)
- **Passport.js** (`passport-google-oauth20`) for Google OAuth 2.0
- **Nodemailer** for SMTP Email OTP and password-reset emails
- **Razorpay Node SDK** (`razorpay`) for order creation and payment/webhook HMAC verification
- **Zod 4** for request validation
- **Helmet**, **CORS**, **cookie-parser**, **express-rate-limit**
- **Node Test Runner (`node --test`)**, **Supertest**, **mongodb-memory-server**

### Tools, Design & Deployment
- **Postman** — Manual API testing and endpoint verification
- **Stitch** — UI design and layout generation (adapted into React + Tailwind components)
- **Vercel** — Frontend deployment (`client/`, SPA rewrites via `client/vercel.json`)
- **Render** — Backend API deployment (`server/`, health check on `/api/health`)

---

## Project Structure

```text
devdesk/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # common, dashboard, home, kanban, payments, profile, projects, tasks
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── hooks/              # useAuth, useToast
│   │   ├── layouts/            # AppLayout (fixed navbar + collapsible sidebar), AuthLayout
│   │   ├── pages/              # 16 route pages (Home, Auth, Dashboard, Projects, Tasks, Kanban, Billing, Profile, 404)
│   │   ├── services/           # Axios API client & domain services
│   │   └── App.jsx             # Router configuration
│   ├── package.json
│   └── vite.config.js          # Dev proxy (/api -> http://localhost:5000)
├── server/                     # Express + Mongoose backend
│   ├── src/
│   │   ├── config/             # database.js, passport.js, planCatalog.js
│   │   ├── controllers/        # auth, dashboard, googleAuth, health, payment, project, task, taskComment
│   │   ├── middleware/         # auth, csrf, error, rateLimit
│   │   ├── models/             # User, Project, Task, TaskComment, Payment, LoginChallenge, EmailOtpGuard
│   │   ├── routes/             # Express routers mounted under /api/*
│   │   ├── services/           # Business logic & external integrations
│   │   ├── utils/              # AppError, authCookies, jwt, seed scripts
│   │   ├── validators/         # Zod schemas
│   │   ├── app.js              # Express app setup (middleware + routes)
│   │   └── server.js           # DB-first startup listener
│   ├── tests/                  # Isolated MongoDB test runner + 8 test files (50 tests)
│   ├── .env.example
│   └── package.json
└── docs/
    ├── PROJECT_DOCUMENTATION.md
    ├── API_DOCUMENTATION.md
    ├── SRS.md
    ├── TESTING.md
    ├── TestCases.xlsx
    ├── CODE0_USAGE.md
    ├── project_screenshots/    # Application UI screenshots
    └── code0_screenshot/       # Code0 AI development screenshots
```

## Getting Started

### Prerequisites
- **Node.js** v18+ (tested with Node.js v22)
- **npm**
- **MongoDB** (local instance or MongoDB Atlas cluster)

### 1. Clone the repository

```sh
git clone https://github.com/Developer-rishii/Devdesk_FriggaCloud.git
cd devdesk
```

### 2. Configure Backend Environment Variables

Copy `server/.env.example` to `server/.env` and fill in your credentials (never commit `.env`):

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/devdesk
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# SMTP / Nodemailer (required for Email OTP & Forgot Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-sender@gmail.com
SMTP_PASS=your-new-app-password
SMTP_FROM=DevDesk <your-sender@gmail.com>

# Google OAuth 2.0
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Razorpay (Test Mode)
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret
```

Optional frontend variable (required when frontend and backend are hosted on different origins, e.g., Vercel + Render):

```env
VITE_API_URL=https://devdesk-friggacloud.onrender.com/api
```

In local development, `client/vite.config.js` proxies `/api` to `http://localhost:5000`.

### 3. Install Dependencies

```sh
npm install --prefix server
npm install --prefix client
```

### 4. Run the Application

Start the backend API server (connects to MongoDB before listening):

```sh
npm run dev --prefix server
```

Start the frontend Vite dev server in a separate terminal:

```sh
npm run dev --prefix client
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health` → `{ "status": "ok" }`

### Optional Seed Scripts

```sh
npm run seed:users --prefix server
npm run seed:sample --prefix server
```

---

## Verification Commands

```sh
npm test --prefix server
npm run lint --prefix server
npm run lint --prefix client
npm run build --prefix client
```

See [docs/TESTING.md](docs/TESTING.md) for the full test suite breakdown and verified results (50 passed, 0 failed).

---

## Screenshots

All application screenshots are stored in [`docs/project_screenshots/`](docs/project_screenshots/), and Code0 AI development screenshots are stored in [`docs/code0_screenshot/`](docs/code0_screenshot/).

### Application Screens

| Screen | Preview |
| --- | --- |
| Screenshot 525 | ![Screenshot 525](docs/project_screenshots/Screenshot%20(525).png) |
| Screenshot 526 | ![Screenshot 526](docs/project_screenshots/Screenshot%20(526).png) |
| Screenshot 528 | ![Screenshot 528](docs/project_screenshots/Screenshot%20(528).png) |
| Screenshot 529 | ![Screenshot 529](docs/project_screenshots/Screenshot%20(529).png) |
| Screenshot 530 | ![Screenshot 530](docs/project_screenshots/Screenshot%20(530).png) |
| Screenshot 531 | ![Screenshot 531](docs/project_screenshots/Screenshot%20(531).png) |
| Screenshot 532 | ![Screenshot 532](docs/project_screenshots/Screenshot%20(532).png) |
| Screenshot 533 | ![Screenshot 533](docs/project_screenshots/Screenshot%20(533).png) |
| Screenshot 534 | ![Screenshot 534](docs/project_screenshots/Screenshot%20(534).png) |
| Screenshot 535 | ![Screenshot 535](docs/project_screenshots/Screenshot%20(535).png) |
| Screenshot 536 | ![Screenshot 536](docs/project_screenshots/Screenshot%20(536).png) |

---

## Detailed Documentation

- [Project Documentation](docs/PROJECT_DOCUMENTATION.md) — Objectives, modules, architecture, workflows, and database schema
- [API Documentation](docs/API_DOCUMENTATION.md) — Endpoints, auth requirements, validation rules, and request/response examples
- [Software Requirements Specification (SRS)](docs/SRS.md) — Lean ISO/IEC/IEEE 29148 requirements & traceability matrix
- [Testing Documentation](docs/TESTING.md) — Test strategy, test cases, verified results, and known limitations
- [Manual Test Cases (Excel)](docs/TestCases.xlsx) — Practical No. 9 manual test case design workbook (12 sheets, 48 TCs)
- [Code0 AI Development Usage](docs/CODE0_USAGE.md) — Recorded AI-assisted development activities and evidence ([screenshots](docs/code0_screenshot/))
