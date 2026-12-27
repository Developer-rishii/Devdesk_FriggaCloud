# DevDesk — Project Documentation

## 1. Project Objectives

DevDesk is a MERN-stack project, task, and issue management platform designed for small software development teams. Its primary engineering objectives are:

1. Provide a single **unified authentication system** supporting email/password OTP verification, Google OAuth 2.0, explicit account linking, and password reset using shared JWT session handling.
2. Enable **project-scoped collaboration** with clear server-enforced authorization between project owners, members, task creators, assignees, and outsiders.
3. Offer both **structured list management** (search, filter, sort) and a **visual Kanban board** synced to the same MongoDB task records.
4. Deliver a **live analytics dashboard** aggregated directly from MongoDB collections.
5. Support **server-priced Razorpay Test Mode billing** with flat workspace passes, idempotent webhooks, and server-side plan quota enforcement.
6. Maintain **reliability and security** through Zod input validation, rate limiting, Helmet headers, CSRF Origin checks, timing-safe HMAC verification, and isolated automated tests.

---

## 2. Functional Modules

| Module | Status | Description |
| --- | --- | --- |
| **Landing & Navigation** | Implemented | Public home page (`/`), pricing section linked to `/billing`, fixed navbar, collapsible sidebar, and custom 404 page (`*`). |
| **Unified Authentication** | Implemented | Registration/login with 6-digit email OTP, Google OAuth 2.0 with explicit password linking, forgot/reset password, logout, and `/me`. |
| **User Profile** | Implemented | Update display name, avatar, and cover banner (`PATCH /api/auth/profile`) with client-side canvas image compression. |
| **Project Management** | Implemented | Create, list, view, update, and delete projects; add/remove members by email; blocks deletion if tasks exist (`409`). |
| **Task & Issue Tracking** | Implemented | Create/edit/delete `Task` and `Bug` items, assign to project owner/members, set priority/status/due date, search/filter/sort. |
| **Kanban Board** | Implemented | Visual board grouped by `Todo`, `In Progress`, `In Review`, and `Completed` with quick status transitions via `PATCH /api/tasks/:id/status`. |
| **Task Comments** | Implemented | Project-member comment thread per task, author-only deletion, and automatic comment cascade when a task is deleted. |
| **Analytics Dashboard** | Implemented | Aggregated counts, status distribution, project progress, priority table, recent activity, and paid-plan insights gating. |
| **Workspace Billing (Razorpay)** | Implemented (Test Mode) | Server-owned INR paise catalog (`starter`, `pro`, `enterprise`), order creation, Checkout signature verification, webhooks, payment history. |
| **Cloud Image Storage** | Planned | Replace inline base64 data URLs with dedicated object storage (e.g., Cloudinary/S3). |
| **Advanced Enterprise Features** | Planned | Audit logs, CSV export, and SAML SSO are not implemented in the backend yet. |

---

## 3. System Architecture

DevDesk follows a layered client-server architecture with clear separation of concerns on both the frontend and backend.

```mermaid
flowchart LR
  subgraph Client["React + Vite Client (client/)"]
    UI["Pages & Components"]
    Ctx["AuthContext & ToastContext"]
    Svc["Axios Services (withCredentials)"]
  end

  subgraph Server["Express API Server (server/)"]
    MW["Helmet, CORS, Raw Webhook,\nJSON Parser, Cookie Parser,\nPassport, CSRF Origin Check"]
    RT["Express Routers (/api/*)"]
    CT["Controllers + Zod Validators"]
    SV["Services (Business Logic)"]
    MD["Mongoose Models"]
  end

  DB[("MongoDB")]
  SMTP["SMTP / Nodemailer"]
  GOOGLE["Google OAuth 2.0"]
  RZP["Razorpay API & Webhooks"]

  UI --> Ctx --> Svc
  Svc -->|HTTPS / Cookies / Bearer JWT| MW
  MW --> RT --> CT --> SV --> MD --> DB
  SV --> SMTP
  SV --> GOOGLE
  SV --> RZP
  RZP -->|Signed POST /api/payments/webhook| MW
```

### Backend Layer Responsibilities
- **`config/`**: MongoDB connection (`database.js`), Passport Google strategy (`passport.js`), and server-owned plan catalog (`planCatalog.js`).
- **`middleware/`**: JWT extraction and email-verification enforcement (`auth.middleware.js`), Origin-based CSRF protection for cookie writes (`csrf.middleware.js`), auth rate limiters (`rateLimit.middleware.js`), and global error mapping (`error.middleware.js`).
- **`routes/`**: Route declarations and middleware wiring mounted under `/api/*`.
- **`validators/`**: Zod schemas validating request bodies, route params, and query strings.
- **`controllers/`**: HTTP request parsing, invoking services, setting cookies, and formatting responses.
- **`services/`**: Core business rules, authorization checks, MongoDB orchestration, SMTP delivery, and Razorpay HMAC logic.
- **`models/`**: Mongoose schemas, indexes, password hashing hooks, and safe serializers (`toSafeObject()`).

### Frontend Layer Responsibilities
- **`pages/`**: Route-level views (`HomePage`, `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `DashboardPage`, `ProjectsPage`, `ProjectDetailsPage`, `ProjectFormPage`, `TasksPage`, `TaskDetailsPage`, `TaskFormPage`, `KanbanPage`, `BillingPage`, `ProfilePage`, `NotFoundPage`).
- **`layouts/`**: `AppLayout` (fixed navbar + collapsible sidebar for authenticated routes) and `AuthLayout`.
- **`components/common/`**: `ProtectedRoute`, `PublicRoute`, `GoogleAuthButton`, `FormInput`, `Button`, `Alert`, `LoadingScreen`.
- **`services/`**: Shared Axios instance (`api.js`) with `withCredentials: true` and domain modules (`authService`, `dashboardService`, `projectService`, `taskService`, `paymentService`).

---

## 4. Application Workflows

### 4.1 Unified Authentication (Email OTP & Google OAuth 2.0)

Both local OTP authentication and Google OAuth issue the exact same HTTP-only JWT session cookie (`devdesk_token`). Local accounts are never auto-linked on Google sign-in.

```mermaid
sequenceDiagram
  actor U as User
  participant C as React Client
  participant S as Express API
  participant DB as MongoDB
  participant M as SMTP / Nodemailer

  Note over U,M: Registration / Login with Email OTP
  U->>C: Submit credentials
  C->>S: POST /api/auth/register or /login
  S->>DB: Create/update EmailOtpGuard & LoginChallenge
  S->>M: Send 6-digit OTP (10 min expiry)
  S-->>C: 202/200 { challengeId } (no JWT issued yet)
  U->>C: Enter 6-digit OTP
  C->>S: POST /api/auth/register/verify or /login/verify
  S->>DB: Verify codeHash, check lockouts, delete challenge
  S-->>C: 200 { user } + Set-Cookie: devdesk_token (HttpOnly)
```

```mermaid
sequenceDiagram
  actor U as User
  participant C as React Client
  participant S as Express API
  participant G as Google OAuth
  participant DB as MongoDB

  U->>C: Click "Continue with Google"
  C->>S: GET /api/auth/google
  S-->>U: Redirect to Google + Set devdesk_oauth_state cookie
  U->>G: Approve Google consent
  G-->>S: GET /api/auth/google/callback?code=...&state=...
  S->>S: Verify HMAC-signed state cookie
  S->>DB: Lookup user by googleId or email
  alt New Google account or already linked
    S-->>C: Redirect /dashboard + Set-Cookie: devdesk_token
  else Unlinked local email exists
    S-->>C: Set devdesk_oauth_link cookie + Redirect /login?link=google
    U->>C: Confirm with existing password
    C->>S: POST /api/auth/google/link { password }
    S->>DB: Set googleId & authProvider='both'
    S-->>C: 200 { user } + Set-Cookie: devdesk_token
  end
```

### 4.2 Razorpay One-Time Workspace Plan Flow

```mermaid
sequenceDiagram
  actor U as User
  participant C as BillingPage / PayNowButton
  participant S as Express API
  participant R as Razorpay
  participant DB as MongoDB

  U->>C: Select plan & cycle (monthly/yearly)
  C->>S: POST /api/payments/orders { planId, billingCycle }
  S->>S: Resolve price from server planCatalog.js (INR paise)
  S->>R: orders.create({ amount, currency: 'INR', receipt })
  R-->>S: { id: orderId }
  S->>DB: Save Payment (status: 'created')
  S-->>C: 201 { keyId, order, payment }
  C->>R: Open official Razorpay Checkout modal
  R-->>C: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
  C->>S: POST /api/payments/verify
  S->>S: Timing-safe HMAC-SHA256 verification
  S->>DB: Idempotently capture Payment & update User planExpiresAt
  S-->>C: 200 { payment, user }
  R-->>S: Async POST /api/payments/webhook (raw body)
  S->>S: Verify x-razorpay-signature with RAZORPAY_WEBHOOK_SECRET
  S->>DB: Handle payment.captured / payment.failed / refund.processed
```

---

## 5. Database Structure (MongoDB / Mongoose)

```mermaid
erDiagram
  USER ||--o{ PROJECT : "owns"
  USER }o--o{ PROJECT : "member of"
  USER ||--o{ TASK : "creates"
  USER ||--o{ TASK : "assigned to"
  USER ||--o{ TASK_COMMENT : "authors"
  USER ||--o{ PAYMENT : "purchases"
  USER ||--o{ LOGIN_CHALLENGE : "optional ref"
  PROJECT ||--o{ TASK : "contains"
  TASK ||--o{ TASK_COMMENT : "has"
```

### Collections & Key Fields

| Collection / Model | Key Fields | Indexes & Constraints |
| --- | --- | --- |
| `User` | `name`, `email`, `password` (`select: false`, optional for Google-only), `googleId`, `authProvider` (`local`/`google`/`both`), `emailVerified`, `passwordResetTokenHash`, `passwordResetExpiresAt`, `role` (`member`/`developer`/`manager`), `avatarUrl`, `coverUrl`, `plan` (`starter`/`pro`/`enterprise`), `billingCycle` (`monthly`/`yearly`/`null`), `planExpiresAt` | `email` unique lowercase; `googleId` unique sparse; timestamps |
| `Project` | `name`, `description`, `owner` (ref `User`), `members` (array ref `User`), `startDate`, `deadline`, `status` (`planning`/`active`/`on_hold`/`completed`), `progress` (`0–100`) | `{ owner: 1, updatedAt: -1 }`, `{ members: 1, updatedAt: -1 }` |
| `Task` | `title`, `description`, `type` (`Task`/`Bug`), `project` (ref `Project`), `assignedTo` (ref `User`/`null`), `createdBy` (ref `User`), `priority` (`Low`/`Medium`/`High`/`Critical`), `status` (`Todo`/`In Progress`/`In Review`/`Completed`), `dueDate` | `{ project: 1, status: 1 }`, `{ project: 1, priority: 1 }`, `{ updatedAt: -1 }` |
| `TaskComment` | `task` (ref `Task`), `author` (ref `User`), `body` (`1–2000` chars) | `task` indexed; `createdAt` only |
| `Payment` | `user` (ref `User`), `plan` (`pro`/`enterprise`), `billingCycle` (`monthly`/`yearly`), `amountPaise`, `currency` (`INR`), `durationDays` (`30`/`365`), `razorpayOrderId`, `razorpayPaymentId`, `razorpayRefundId`, `status` (`created`/`captured`/`failed`/`refunded`), `failureReason`, `capturedAt`, `refundedAt`, `planExpiresAt` | `user` indexed; `status` indexed; `razorpayOrderId` unique; `razorpayPaymentId` unique sparse |
| `LoginChallenge` | `challengeId`, `userId`, `email`, `purpose` (`login`/`registration`), `pendingName`, `pendingPasswordHash`, `codeHash`, `expiresAt`, `attempts` | `challengeId` unique; `email` unique; TTL index on `expiresAt` (`expires: 0`) |
| `EmailOtpGuard` | `email`, `failedAttempts`, `lockedUntil`, `lastSentAt`, `sendWindowStartedAt`, `sendCount` | `email` unique; persists OTP limits across challenges & restarts |

---

## 6. Key Technical & Security Decisions

- **DB-first server startup**: `server/src/server.js` connects to MongoDB before calling `app.listen()`, so the API does not accept traffic without a database connection.
- **Unified JWT session cookie + Bearer support**: `requireAuth` accepts either `Authorization: Bearer <token>` or the HTTP-only `devdesk_token` cookie (and requires `emailVerified === true`). Production cookies use `httpOnly: true`, `sameSite: 'none'`, and `secure: true`.
- **CSRF protection**: Unsafe HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`) authenticated by cookie must include an `Origin` header matching `CLIENT_URL`. Bearer-token API clients bypass this check.
- **Password safety**: `bcrypt` with 10 salt rounds; Zod enforces a 72 UTF-8 byte ceiling to match bcrypt's input limit.
- **Safe search**: Task keyword search escapes regex metacharacters before passing input to MongoDB `$regex`.
- **Timing-safe HMAC verification**: Both Razorpay Checkout signatures and raw-body webhooks are verified using `crypto.timingSafeEqual`. The webhook route is mounted with `express.raw({ type: 'application/json' })` *before* `express.json()` in `server/src/app.js`.
- **Server-side plan enforcement**:
  - `Starter` (Free): max `3` owned projects, max `5` entries in `Project.members` (owner not counted), `insightsEnabled: false`.
  - `Pro Team` (`₹999` / 30 days, `₹9,588` / 365 days): unlimited projects, max `25` members/project, `insightsEnabled: true`.
  - `Enterprise` (`₹2,499` / 30 days, `₹23,988` / 365 days): unlimited projects and members, `insightsEnabled: true`.
  - Existing users without plan fields automatically default to `starter` via `getEffectivePlan()`.
- **Refund handling**: Processing `refund.processed` (or `payment.refunded`) downgrades the account back to `starter` unless another newer active captured payment exists.
