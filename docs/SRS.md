# Software Requirements Specification (SRS) — DevDesk

**Standard:** Lean ISO/IEC/IEEE 29148:2018 structure  
**Project:** DevDesk — MERN Developer Task and Issue Management Application  
**Context:** Software Developer Intern Assessment — Frigga Cloud Labs  
**Repository:** `Developer-rishii/Devdesk_FriggaCloud`  
**Document Version:** 1.0  
**Date:** 2026-12-27  

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the implemented functional requirements, non-functional requirements, external interfaces, data model, verification traceability, known limitations, and future scope for **DevDesk**. It is intended for assessment reviewers, maintainers, and developers evaluating the system against the Frigga Cloud Labs Software Developer Intern requirements.

### 1.2 Scope
DevDesk is a web-based full-stack application built on the **MERN** stack (MongoDB, Express, React, Node.js). It enables software development teams to:
- Authenticate securely via email/password with 6-digit email OTP verification, Google OAuth 2.0 (with explicit account linking), and password reset.
- Manage projects and project membership with owner/member authorization boundaries.
- Create, assign, search, filter, sort, update, and delete tasks and bug reports.
- Track task status visually using a Kanban board and collaborate via task comments.
- Monitor delivery metrics through an analytics dashboard.
- Manage flat-rate, one-time INR workspace plans (`starter`, `pro`, `enterprise`) via Razorpay Test Mode checkout and webhooks.

Only features currently implemented in this codebase are specified as requirements. Unfinished or external-only enhancements are listed in **Section 8 (Known Limitations and Future Scope)**.

### 1.3 Definitions, Acronyms, and Abbreviations
| Term | Definition |
| --- | --- |
| **MERN** | MongoDB, Express.js, React, Node.js |
| **JWT** | JSON Web Token used for authenticated sessions (`devdesk_token` HTTP-only cookie or Bearer token) |
| **OTP** | 6-digit One-Time Password delivered by email for registration and login verification |
| **OAuth 2.0** | Delegated authentication protocol used for Google Sign-In |
| **HMAC-SHA256** | Keyed-hash message authentication code used to verify Razorpay Checkout signatures and webhooks |
| **CSRF** | Cross-Site Request Forgery, mitigated via `Origin` verification on cookie-authenticated unsafe requests |
| **RBAC / AuthZ** | Authorization rules governing Project Owners, Project Members, Task Creators, Assignees, and Comment Authors |
| **Paise** | Smallest INR currency unit (`100` paise = `₹1`) used for server-side Razorpay order pricing |
| **FR / NFR** | Functional Requirement / Non-Functional Requirement |

### 1.4 References
- [README.md](../README.md) — Project overview, setup, environment variables, and scripts
- [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md) — Architecture, Mermaid workflows, and design notes
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) — REST API endpoint catalog and examples
- [TESTING.md](TESTING.md) — Test strategy, cases, and verified results
- [CODE0_USAGE.md](CODE0_USAGE.md) — AI-assisted development evidence
- ISO/IEC/IEEE 29148:2018 — Systems and software engineering — Life cycle processes — Requirements engineering

---

## 2. Overall Description

### 2.1 Problem Statement
Small development teams often spread project tracking, bug reports, assignments, and status updates across disconnected tools. DevDesk consolidates these workflows into a single authenticated web workspace backed by MongoDB and a RESTful Express API.

### 2.2 User Classes and Characteristics
| User Class | Description & Key Capabilities |
| --- | --- |
| **Unauthenticated Visitor** | Can view the public landing page, pricing overview, sign in, register, initiate Google OAuth, and request password reset. |
| **Authenticated User (Developer / Member / Manager)** | Holds a verified email identity; can access dashboard, profile, billing, and create or join projects. Note: `User.role` enum (`member`, `developer`, `manager`) is stored on the account, while resource permissions are primarily enforced by relationship (owner, member, creator, assignee, author). |
| **Project Owner** | Creator of a project. Can update/delete the project (when task-free), add/remove members, and edit/delete any task in the project. |
| **Project Member** | Added by the owner by email. Can view the project, create tasks, comment on tasks, delete their own comments, and update status of tasks assigned to them. |
| **Task Creator / Assignee** | Creator can edit/delete the task; Assignee can update the task status (`PATCH /api/tasks/:id/status`). |

### 2.3 Operating Environment
- **Client Runtime:** Modern desktop/mobile web browsers supporting ES modules, cookies, and Fetch/XHR (built with React 19 + Vite 6 + Tailwind CSS v4).
- **Server Runtime:** Node.js (ES modules; tested on Node.js v22), Express 4.
- **Database:** MongoDB (Atlas or local instance) via Mongoose 8; `mongodb-memory-server` for automated tests.
- **External Services (optional/env-configured):** SMTP server (Nodemailer) for OTP/reset emails, Google OAuth 2.0, and Razorpay Test Mode API/webhooks.

### 2.4 Assumptions and Dependencies
- Users have access to a valid email inbox to receive 6-digit OTP codes and password-reset links when using local authentication.
- Local development uses Vite's dev proxy (`/api` → `http://localhost:5000`); cross-origin deployments configure `CLIENT_URL` (server) and `VITE_API_URL` (client).
- Existing users without plan fields (`plan`, `billingCycle`, `planExpiresAt`) are treated as `starter` by `getEffectivePlan()`.
- Live SMTP delivery, Google consent screen round-trip, and live Razorpay Checkout/webhooks depend on valid external credentials in `server/.env`.

### 2.5 Design and Implementation Constraints
- **Required Stack:** MongoDB, Express, React, Node.js.
- **No Secret Leakage:** Credentials (`MONGODB_URI`, `JWT_SECRET`, `SMTP_*`, `GOOGLE_CLIENT_SECRET`, `RAZORPAY_*`) must live exclusively in server environment variables.
- **No Per-Seat or Recurring Billing:** Razorpay integration is constrained to flat per-account one-time workspace passes (30-day / 365-day).
- **Password Byte Limit:** Bcrypt truncates inputs beyond 72 bytes, so Zod explicitly enforces a 72 UTF-8 byte ceiling.
- **No Hard Deletion of Non-Empty Projects:** Projects containing tasks return `409` on delete to preserve task integrity.

---

## 3. Functional Requirements

Priority scale: **High** (core assessment/security requirement), **Medium** (important collaboration/product workflow), **Low** (supporting enhancement).

### 3.1 Authentication, Session & Profile

| ID | Requirement | Priority | Acceptance Criteria |
| --- | --- | --- | --- |
| **FR-01** | **Email Registration with OTP** | High | `POST /api/auth/register` validates `name`, `email`, `password` (≤ 72 UTF-8 bytes), sends a 6-digit OTP via SMTP, and returns `202` with `challengeId` without creating a `User` or issuing a JWT until `POST /api/auth/register/verify` succeeds (`200` + HTTP-only `devdesk_token` cookie). Duplicate verified emails are rejected (`409`). |
| **FR-02** | **Email/Password Login with OTP** | High | `POST /api/auth/login` verifies credentials (`401` on mismatch), sends a 6-digit OTP, and returns `200` with `challengeId`. `POST /api/auth/login/verify` issues `devdesk_token` only for valid, unexpired, unused codes. Failed attempts lock the account persistently via `EmailOtpGuard` (`429`). If SMTP fails, no session is issued. |
| **FR-03** | **Unified JWT Session & Logout** | High | `requireAuth` authenticates requests using `Authorization: Bearer <jwt>` or the HTTP-only `devdesk_token` cookie, enforces `emailVerified === true` (`403` otherwise), and attaches `req.user`. `GET /api/auth/me` returns safe user data including effective plan. `POST /api/auth/logout` clears `devdesk_token`. |
| **FR-04** | **Forgot & Reset Password** | High | `POST /api/auth/forgot-password` generates a 15-minute hashed reset token for password-enabled accounts and emails a reset link. For Google-only accounts, it returns the same generic response without creating a reset token. `POST /api/auth/reset-password` updates the password only for valid, unexpired tokens. |
| **FR-05** | **Google OAuth 2.0 & Explicit Linking** | High | `GET /api/auth/google` sets an HMAC-signed `devdesk_oauth_state` cookie. `GET /api/auth/google/callback` validates state and Google-verified email, logs in linked/new users with the unified `devdesk_token` cookie, and **never** auto-links unlinked local email accounts—requiring explicit password confirmation via `POST /api/auth/google/link`. |
| **FR-06** | **Profile Management** | Medium | Authenticated users can update `name`, `avatarUrl`, and/or `coverUrl` via `PATCH /api/auth/profile`. Image fields accept `""`, `data:image/`, `http://`, or `https://` up to `3,000,000` characters. Client compresses uploaded images with `<canvas>`. |

### 3.2 Projects & Collaboration

| ID | Requirement | Priority | Acceptance Criteria |
| --- | --- | --- | --- |
| **FR-07** | **Project CRUD** | High | Authenticated users can create (`POST /api/projects`), list visible (`GET /api/projects`), and view visible projects (`GET /api/projects/:id`). Only the project owner can update (`PUT /api/projects/:id`) or delete (`DELETE /api/projects/:id`). `deadline < startDate` returns `400`. Deleting a project that still has tasks returns `409`. |
| **FR-08** | **Project Member Management** | High | Only project owners can add existing registered users by email (`POST /api/projects/:id/members`) or remove members (`DELETE /api/projects/:id/members/:memberId`). Adding the owner or a duplicate member returns `409`; unknown emails return `404`. |

### 3.3 Tasks, Kanban & Comments

| ID | Requirement | Priority | Acceptance Criteria |
| --- | --- | --- | --- |
| **FR-09** | **Task & Bug CRUD** | High | Project owners/members can create `Task` or `Bug` items (`POST /api/tasks`) with optional `assignedTo` (must be owner or member, else `400`), `priority` (`Low`/`Medium`/`High`/`Critical`), `status` (`Todo`/`In Progress`/`In Review`/`Completed`), and `dueDate`. Only task creator or project owner can edit (`PUT /api/tasks/:id`) or delete (`DELETE /api/tasks/:id`). |
| **FR-10** | **Task Search, Filter & Sort** | High | `GET /api/tasks` supports filtering visible tasks by `project`, `status`, `priority`, `assignedTo`, keyword `search` (regex-escaped, max 200 chars), and `sort` (`newest`, `oldest`, `dueDate`). Invalid ObjectIds return `400`. |
| **FR-11** | **Kanban Board & Status Updates** | Medium | The client `/kanban` page groups visible tasks by status columns (`Todo`, `In Progress`, `In Review`, `Completed`). Updating status calls `PATCH /api/tasks/:id/status`, permitted only for the assignee, task creator, or project owner (`403` otherwise). |
| **FR-12** | **Task Comments** | Medium | Project owners/members can list (`GET /api/tasks/:id/comments`) and add (`POST /api/tasks/:id/comments`, 1–2000 trimmed chars) comments. Only the comment author can delete (`DELETE /api/comments/:id`, `204`). Deleting a task cascade-deletes all its comments. |

### 3.4 Dashboard, Billing & System Health

| ID | Requirement | Priority | Acceptance Criteria |
| --- | --- | --- | --- |
| **FR-13** | **Analytics Dashboard** | Medium | `GET /api/dashboard` aggregates KPIs, `statusDistribution`, `projectProgress`, `highPriorityTasks`, `recentActivity`, and `insights` from projects visible to the authenticated user. Returns zeroed metrics when the user has no projects. `weeklyActivity` and `insights.overdueCount` are gated by paid-plan `insightsEnabled`. |
| **FR-14** | **Razorpay One-Time Workspace Plans** | Medium | `GET /api/payments/plans` exposes the server-owned INR catalog (`starter` free; `pro` ₹999/30d or ₹9,588/365d; `enterprise` ₹2,499/30d or ₹23,988/365d). `POST /api/payments/orders` ignores client-supplied amounts. `POST /api/payments/verify` checks HMAC-SHA256 signature with timing-safe comparison and activates/extends the user's plan. `GET /api/payments/history` returns the authenticated user's payments. |
| **FR-15** | **Razorpay Webhooks & Refund Downgrade** | Medium | `POST /api/payments/webhook` reads the raw JSON body (mounted before `express.json()`), validates `x-razorpay-signature` (`400` if invalid), idempotently handles `payment.captured`, records `payment.failed` without changing the active plan, and on `refund.processed` / `payment.refunded` reverts the user to `starter` unless a newer active captured payment exists. |
| **FR-16** | **Plan Quota Enforcement** | Medium | Server enforces `starter` limits of `3` owned projects and `5` entries in `Project.members` (owner excluded), and `pro` limit of `25` members per project (`403` when exceeded). `enterprise` has unlimited projects and members. |
| **FR-17** | **API Health Check & DB-First Startup** | High | `GET /api/health` returns `200` `{ "status": "ok" }`. `startServer()` connects to MongoDB before calling `app.listen()`, failing cleanly if the database is unreachable. |

---

## 4. Non-Functional Requirements

| ID | Category | Requirement | Measurement / Current Evidence |
| --- | --- | --- | --- |
| **NFR-01** | **Security** | Passwords must be hashed and never returned in API responses. | `bcrypt` (10 salt rounds), `password` field has `select: false`, `toSafeObject()` strips sensitive fields. |
| **NFR-02** | **Security** | Cookie-authenticated unsafe requests must resist CSRF and brute-force abuse. | `requireCookieCsrfProtection` checks `Origin === CLIENT_URL` (`403` on mismatch). `authRateLimiter` (30/15m) and `loginRateLimiter` (5/15m) protect auth routes; `helmet()` sets HTTP security headers. |
| **NFR-03** | **Security** | Payment and webhook signatures must be verified without timing leaks. | `verifyHmacSignature()` uses Node `crypto.timingSafeEqual` over SHA-256 HMAC digests. |
| **NFR-04** | **Validation & Error Handling** | All client inputs and route IDs must be validated before DB writes, and internal stack traces must not leak in production. | Zod schemas validate bodies, params, and queries (`400` on failure). Duplicate keys map to `409`; `500+` errors return generic `"Internal server error"` when `NODE_ENV=production`. |
| **NFR-05** | **Usability** | UI must provide clear loading, error, toast feedback, responsive layout, and a custom 404 page. | Fixed navbar + collapsible sidebar in `AppLayout`, `ToastContext` notifications, `LoadingScreen`, `ProtectedRoute`/`PublicRoute` guards, and `NotFoundPage` (`*`). |
| **NFR-06** | **Performance** | Database queries for primary listing views must be indexed; automated suite must complete quickly in CI/local runs. | Compound indexes on `Project` (`owner`, `members` + `updatedAt`) and `Task` (`project` + `status`/`priority`, `updatedAt`). Verified server suite executes 50 tests in ~10.1 seconds locally. *Note: No production load/latency SLA benchmark has been executed.* |
| **NFR-07** | **Maintainability** | Code must follow layered modular separation and pass lint/build checks cleanly. | Server separates `routes/`, `controllers/`, `services/`, `models/`, `validators/`, `middleware/`, `config/`, and `utils/`. Client separates `pages/`, `components/`, `layouts/`, `context/`, `hooks/`, and `services/`. Both packages pass ESLint (`0` errors) and Vite builds cleanly. |
| **NFR-08** | **Test Isolation** | Automated API tests must never read from or write to a production database. | `server/tests/run-tests.js` spawns an ephemeral `mongodb-memory-server` instance (`devdesk_test`). `unified-auth.test.js` uses its own DB (`devdesk_unified_auth_test`). |

---

## 5. External Interfaces

### 5.1 User Interface (React Client)
- **Public routes:** `/` (landing & pricing), `/login`, `/register`, `/forgot-password`, `/reset-password`, `*` (404).
- **Protected routes (via `ProtectedRoute` + `AppLayout`):** `/dashboard`, `/billing`, `/kanban`, `/profile`, `/projects`, `/projects/new`, `/projects/:projectId`, `/projects/:projectId/edit`, `/tasks`, `/tasks/new`, `/tasks/:taskId`, `/tasks/:taskId/edit`.
- **Session transport:** Axios client (`client/src/services/api.js`) configured with `withCredentials: true` and base URL `import.meta.env.VITE_API_URL || '/api'`.

### 5.2 REST API Interface
All endpoints are mounted under `/api` returning JSON (except `204` deletes and OAuth redirects):
- `/api/health` — Public health check
- `/api/auth/*` — Registration/login OTP, password reset, Google OAuth + explicit linking, logout, `/me`, `/profile`
- `/api/dashboard` — Aggregated metrics & plan-gated insights
- `/api/projects/*` — Project CRUD and member management
- `/api/tasks/*` — Task CRUD, status updates, search/filter/sort, and task comment creation/listing
- `/api/comments/:id` — Comment deletion
- `/api/payments/*` — Public plan catalog, order creation, Checkout verify, payment history, and raw-body webhook receiver

See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for full request/response contracts.

### 5.3 Database Interface
- **MongoDB** accessed exclusively through **Mongoose 8** ODM.
- Connection string supplied via `MONGODB_URI`.

### 5.4 External Service Interfaces
- **SMTP / Email (`nodemailer`):** Sends 6-digit OTP codes (10-min expiry) and password-reset emails (15-min expiry) using `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.
- **Google OAuth 2.0 (`passport-google-oauth20`):** Uses `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`.
- **Razorpay (`razorpay` + Checkout JS SDK):** Server creates INR orders and verifies HMACs using `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`. Client dynamically loads `https://checkout.razorpay.com/v1/checkout.js`.

---

## 6. Data Model

DevDesk persists data across 7 Mongoose models (see the ER diagram in [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md#5-database-structure-mongodb--mongoose)):

| Model | Purpose | Key Constraints / Indexes |
| --- | --- | --- |
| `User` | Accounts, auth provider, profile URLs, active workspace plan | `email` unique lowercase; `googleId` unique sparse; `password` excluded by default (`select: false`); `plan` defaults to `'starter'` |
| `Project` | Team workspaces with owner and member references | Indexes: `{ owner: 1, updatedAt: -1 }`, `{ members: 1, updatedAt: -1 }`; `progress` `0–100` |
| `Task` | Tasks and bug reports tied to a project | Indexes: `{ project: 1, status: 1 }`, `{ project: 1, priority: 1 }`, `{ updatedAt: -1 }` |
| `TaskComment` | Discussion comments linked to a task and author | `task` indexed; `body` `1–2000` chars; `createdAt` only |
| `Payment` | Razorpay order, payment, refund, and plan expiry history | `razorpayOrderId` unique; `razorpayPaymentId` unique sparse; `user` & `status` indexed |
| `LoginChallenge` | Temporary hashed OTP challenges for login/registration | `challengeId` unique; `email` unique; TTL index on `expiresAt` (`expires: 0`) |
| `EmailOtpGuard` | Persistent per-email OTP attempt, lockout, and resend counters | `email` unique |

---

## 7. Verification & Traceability Matrix

Automated backend tests were executed via `npm test --prefix server` (`node tests/run-tests.js`) with **`50` passed, `0` failed, `0` skipped** (see [TESTING.md](TESTING.md)).

| Req ID | Verification Type | Test File(s) / Evidence | Status |
| --- | --- | --- | --- |
| **FR-01** | Automated | `server/tests/auth.test.js`, `server/tests/integration.test.js` | Pass (SMTP stubbed) |
| **FR-02** | Automated | `server/tests/auth.test.js`, `server/tests/integration.test.js` | Pass (SMTP stubbed) |
| **FR-03** | Automated | `server/tests/auth.test.js`, `server/tests/integration.test.js` | Pass |
| **FR-04** | Automated | `server/tests/unified-auth.test.js` | Pass (SMTP stubbed) |
| **FR-05** | Automated | `server/tests/unified-auth.test.js` | Pass (OAuth provider mocked/stubbed) |
| **FR-06** | Manual | Client canvas upload tested locally; no dedicated backend unit test for `PATCH /api/auth/profile` | Partially Tested (Manual) |
| **FR-07** | Automated | `server/tests/project.test.js`, `server/tests/integration.test.js` | Pass |
| **FR-08** | Automated | `server/tests/project.test.js`, `server/tests/integration.test.js` | Pass |
| **FR-09** | Automated | `server/tests/task.test.js`, `server/tests/integration.test.js` | Pass |
| **FR-10** | Automated | `server/tests/task.test.js`, `server/tests/integration.test.js` | Pass |
| **FR-11** | Automated (API) / Manual (UI) | `server/tests/task.test.js`, `server/tests/integration.test.js` (`PATCH /status`) | API Pass; UI Manual |
| **FR-12** | Automated | `server/tests/integration.test.js` | Pass |
| **FR-13** | Automated | `server/tests/dashboard.test.js` (includes Starter gating & Pro access) | Pass |
| **FR-14** | Automated | `server/tests/integration.test.js` (fake Razorpay client + real HMAC verify) | Pass (mocked gateway) |
| **FR-15** | Automated | `server/tests/integration.test.js` (`payment.captured`, `payment.failed`, `refund.processed`) | Pass (mocked webhook body) |
| **FR-16** | Automated | `server/tests/integration.test.js` (Starter 3/5 caps & Pro unlock) | Pass |
| **FR-17** | Automated | `server/tests/health.test.js`, `server/tests/server-startup.test.js` | Pass |
| **NFR-01–04** | Automated | Covered across `auth.test.js`, `unified-auth.test.js`, `integration.test.js`, validators | Pass |
| **NFR-05** | Manual | React Router views, toast notifications, responsive sidebar, 404 page | Manual |
| **NFR-06** | Not Tested (Load) | 50-test suite completed in ~10.1s; no production load/stress benchmark executed | Not Tested (Load SLA) |
| **NFR-07** | Automated | `npm run lint --prefix server`, `npm run lint --prefix client`, `npm run build --prefix client` | Pass (`0` errors) |
| **NFR-08** | Automated | `server/tests/run-tests.js` (`mongodb-memory-server`) | Pass |

---

## 8. Known Limitations and Future Scope

### 8.1 Known Limitations
- **No automated frontend test suite:** Client components, forms, and Kanban drag-and-drop interactions lack Vitest/Jest/Playwright automated tests.
- **External integrations mocked in CI tests:** Live Gmail/SMTP delivery, real Google OAuth consent screen flow, and live Razorpay Test Mode Checkout/webhook delivery require configured credentials and a reachable public backend URL (e.g., Render).
- **Inline profile images:** Avatar and cover images are stored as validated base64 data URLs or external HTTP(S) URLs rather than object storage.
- **No load/performance benchmark:** Production latency, concurrency, and bundle-splitting targets have not been formally benchmarked (Vite logs a non-blocking ~638 kB chunk-size warning).
- **Limited role differentiation:** `User.role` stores `member`/`developer`/`manager`, but authorization currently relies on per-resource relationships (owner, member, creator, assignee, author) rather than org-wide RBAC.
- **Untested endpoint gap:** `PATCH /api/auth/profile` does not yet have a dedicated automated test case.

### 8.2 Future Scope
- **Cloud media storage** (e.g., Cloudinary or AWS S3) for profile avatars, cover banners, and task file attachments.
- **Automated frontend & E2E tests** using Vitest/React Testing Library and Playwright.
- **Real-time updates** (WebSockets / Socket.IO) for live Kanban board and comment sync.
- **Email/in-app notifications** for task assignments, mentions, and approaching due dates.
- **Enterprise features:** CSV export, audit logs, and SAML SSO.
- **Code splitting & caching** on the React bundle to reduce the main chunk size.
- **Automated CI/CD pipeline** (GitHub Actions) running server tests, linting, and client builds on pull requests.
