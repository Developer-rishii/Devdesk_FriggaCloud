# DevDesk — API Documentation

Base URL (local development): `http://localhost:5000`  
All routes are mounted under `/api`.

## Authentication & Security Conventions

- **Session transport**: Protected routes accept either:
  - HTTP-only cookie: `devdesk_token=<jwt>` (default for the React client), or
  - Header: `Authorization: Bearer <jwt>`
- **Email verification**: `requireAuth` rejects unverified accounts with `403`.
- **CSRF protection**: Unsafe requests (`POST`, `PUT`, `PATCH`, `DELETE`) authenticated with `devdesk_token` must include `Origin` matching `CLIENT_URL` (`403` otherwise).
- **Rate limiting** (skipped when `NODE_ENV=test`):
  - `authRateLimiter`: 30 requests / 15 minutes on auth routes.
  - `loginRateLimiter`: 5 requests / 15 minutes on `POST /api/auth/login`.
- **Validation errors**: Zod failures return `400` with `{ "message": "...", "errors": [{ "field": "...", "message": "..." }] }`.
- **Unmatched routes**: Return `404` `{ "message": "Route not found: <METHOD> <URL>" }`.

---

## 1. Health

### `GET /api/health`
Check API availability. **Auth:** Public.

**Response `200`:**
```json
{ "status": "ok" }
```

---

## 2. Authentication & Profile (`/api/auth`)

### `POST /api/auth/register`
Start account registration and send a 6-digit OTP via SMTP. Does **not** create the `User` record or issue a session until verified. **Auth:** Public (`authRateLimiter`).

**Body:**
```json
{
  "name": "Rushikesh Sawarkar",
  "email": "rushi@example.com",
  "password": "strong-password-123"
}
```
Validation: `name` (2–80 chars), valid `email`, `password` (6–128 chars, ≤ 72 UTF-8 bytes).

**Response `202`:** Returns challenge metadata including `challengeId` (no JWT returned).

### `POST /api/auth/register/verify`
Verify the registration OTP, create/verify the user, and set the `devdesk_token` HTTP-only cookie. **Auth:** Public (`authRateLimiter`).

**Body:**
```json
{
  "challengeId": "uuid-from-register",
  "code": "123456"
}
```

**Response `200`:** `{ "user": { ... } }` + `Set-Cookie: devdesk_token=...`

### `POST /api/auth/login`
Verify email/password credentials and send a 6-digit login OTP. **Auth:** Public (`loginRateLimiter`, `authRateLimiter`).

**Body:** `{ "email": "rushi@example.com", "password": "strong-password-123" }`

**Response `200`:** Returns `challengeId` (no JWT returned yet). Returns `401` on invalid credentials.

### `POST /api/auth/login/verify`
Verify the login OTP and set the `devdesk_token` HTTP-only cookie. **Auth:** Public (`authRateLimiter`).

**Body:** `{ "challengeId": "uuid-from-login", "code": "123456" }`

**Response `200`:** `{ "user": { ... } }` + `Set-Cookie: devdesk_token=...`  
Returns `400` for invalid/expired/replayed codes and `429` when locked out after repeated failures.

### `POST /api/auth/forgot-password`
Request a 15-minute password reset link for local accounts. Returns the same generic response for Google-only accounts (guiding them to sign in with Google) without creating a reset token. **Auth:** Public (`authRateLimiter`).

**Body:** `{ "email": "rushi@example.com" }`

### `POST /api/auth/reset-password`
Reset password using a valid, unexpired token. **Auth:** Public (`authRateLimiter`).

**Body:** `{ "token": "<reset-token>", "password": "new-strong-password" }`

### `GET /api/auth/google`
Initiate Google OAuth 2.0 flow and set a short-lived HMAC-signed `devdesk_oauth_state` cookie. **Auth:** Public (`authRateLimiter`).

### `GET /api/auth/google/callback`
Handle Google OAuth callback, validate `state` cookie, require Google-verified email, and either issue `devdesk_token` and redirect to the client or set `devdesk_oauth_link` for explicit account linking if an unlinked local email exists. **Auth:** Public (`authRateLimiter`).

### `POST /api/auth/google/link`
Explicitly link a pending Google OAuth identity (from `devdesk_oauth_link` cookie) to an existing local account by confirming its password. **Auth:** Public with valid pending link cookie (`authRateLimiter`).

**Body:** `{ "password": "existing-local-password" }`

### `POST /api/auth/logout`
Clear the `devdesk_token` cookie. **Auth:** Public (Origin check applies if cookie is sent).

### `GET /api/auth/me`
Return the currently authenticated user profile (including effective `plan`, `billingCycle`, `planExpiresAt`, and `entitlements`). **Auth:** Required.

**Response `200`:**
```json
{
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Rushikesh Sawarkar",
    "email": "rushi@example.com",
    "role": "developer",
    "authProvider": "local",
    "emailVerified": true,
    "avatarUrl": "",
    "coverUrl": "",
    "plan": "starter",
    "billingCycle": null,
    "planExpiresAt": null,
    "entitlements": {
      "maxProjects": 3,
      "maxMembersPerProject": 5,
      "insightsEnabled": false
    },
    "createdAt": "2026-12-25T10:00:00.000Z"
  }
}
```

### `PATCH /api/auth/profile`
Update the current user's name, avatar, and/or cover banner (at least one field required). **Auth:** Required.

**Body:**
```json
{
  "name": "Rushikesh S.",
  "avatarUrl": "data:image/jpeg;base64,...",
  "coverUrl": "https://example.com/banner.jpg"
}
```
Images must be `data:image/`, `http://`, `https://`, or `""` and ≤ `3,000,000` characters (~2 MB).

---

## 3. Dashboard (`/api/dashboard`)

### `GET /api/dashboard`
Aggregate project/task metrics, status distribution, project progress, priority tasks, recent activity, and insights for projects visible to the authenticated user. **Auth:** Required.

For `starter` accounts, `weeklyActivity` is `[]` and `insights.overdueCount` is `null` (`insights.enabled: false`). Paid plans (`pro`, `enterprise`) receive the 7-day `weeklyActivity` array and `overdueCount`.

**Response `200` (abbreviated):**
```json
{
  "stats": {
    "totalProjects": 2,
    "activeProjects": 1,
    "totalTasks": 3,
    "pendingTasks": 1,
    "inProgressTasks": 1,
    "inReviewTasks": 0,
    "completedTasks": 1,
    "highPriorityIssues": 2,
    "criticalIssues": 1
  },
  "statusDistribution": { "Todo": 1, "In Progress": 1, "In Review": 0, "Completed": 1 },
  "projectProgress": [],
  "weeklyActivity": [],
  "highPriorityTasks": [],
  "recentActivity": [],
  "insights": {
    "enabled": false,
    "plan": "starter",
    "completionRate": 33,
    "overdueCount": null
  }
}
```

---

## 4. Projects (`/api/projects`)

All endpoints require authentication (`router.use(requireAuth)`). Project IDs must be valid MongoDB ObjectIds (`400` otherwise).

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/projects` | Authenticated user | Create project (enforces plan `maxProjects`; `403` when exceeded) |
| `GET` | `/api/projects` | Owner or member | List all projects visible to the user |
| `GET` | `/api/projects/:id` | Owner or member | Get project details (`404` if hidden/missing) |
| `PUT` | `/api/projects/:id` | Owner only | Update project fields (`403` for non-owners; `400` if `deadline < startDate`) |
| `DELETE` | `/api/projects/:id` | Owner only | Delete project (`409` if tasks still exist) |
| `POST` | `/api/projects/:id/members` | Owner only | Add existing user by `{ "email": "..." }` (enforces plan `maxMembersPerProject`, owner excluded) |
| `DELETE` | `/api/projects/:id/members/:memberId` | Owner only | Remove a member from the project |

**Create/Update fields:** `name` (2–120 chars), `description` (≤ 2000 chars), `startDate` (ISO datetime or `null`), `deadline` (ISO datetime or `null`), `status` (`planning` | `active` | `on_hold` | `completed`), `progress` (integer `0–100`).

---

## 5. Tasks & Task Comments (`/api/tasks`, `/api/comments`)

All endpoints require authentication. IDs must be valid MongoDB ObjectIds (`400` otherwise).

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/tasks` | Project owner or member | Create task/bug (`assignedTo` must be project owner or member) |
| `GET` | `/api/tasks` | Authenticated user | List visible tasks with optional query filters |
| `GET` | `/api/tasks/:id` | Project owner or member | Get task details |
| `PUT` | `/api/tasks/:id` | Task creator or project owner | Update task fields (`403` otherwise) |
| `PATCH` | `/api/tasks/:id/status` | Assignee, creator, or owner | Update `{ "status": "..." }` (`403` otherwise) |
| `DELETE` | `/api/tasks/:id` | Task creator or project owner | Delete task and cascade-delete its comments (`204`) |
| `POST` | `/api/tasks/:id/comments` | Project owner or member | Add comment `{ "body": "..." }` (1–2000 chars, returns `201`) |
| `GET` | `/api/tasks/:id/comments` | Project owner or member | List comments for a task |
| `DELETE` | `/api/comments/:id` | Comment author only | Delete a comment (`204`; `403` for non-authors) |

**Query parameters for `GET /api/tasks`:** `project` (ObjectId), `search` (max 200 chars, regex-escaped), `status` (`Todo` | `In Progress` | `In Review` | `Completed`), `priority` (`Low` | `Medium` | `High` | `Critical`), `assignedTo` (ObjectId), `sort` (`newest` | `oldest` | `dueDate`).

---

## 6. Payments & Workspace Plans (`/api/payments`)

Prices are owned exclusively by the server in `server/src/config/planCatalog.js` (INR paise). Client-supplied amounts are ignored.

### `GET /api/payments/plans`
Return the public flat-workspace plan catalog. **Auth:** Public.

### `POST /api/payments/orders`
Create a server-priced Razorpay INR order for the authenticated user. **Auth:** Required.

**Body:**
```json
{
  "planId": "pro",
  "billingCycle": "monthly"
}
```
Allowed values: `planId` ∈ `["pro", "enterprise"]`, `billingCycle` ∈ `["monthly", "yearly"]`.

**Response `201`:** `{ "keyId": "rzp_test_...", "order": { "id", "amount", "currency": "INR", "receipt" }, "payment": { ... } }`

### `POST /api/payments/verify`
Verify Razorpay Checkout HMAC-SHA256 signature (`order_id|payment_id`) using `RAZORPAY_KEY_SECRET` (timing-safe), idempotently capture the payment, and activate/extend the user's plan. **Auth:** Required.

**Body:**
```json
{
  "razorpay_order_id": "order_...",
  "razorpay_payment_id": "pay_...",
  "razorpay_signature": "<hmac-sha256-hex>"
}
```

**Response `200`:** `{ "payment": { ... }, "user": { ... }, "alreadyProcessed": false }`  
Returns `400` on invalid signature, `404` if order is not found for the user.

### `GET /api/payments/history`
List payment records for the authenticated user, sorted newest first. **Auth:** Required.

**Response `200`:** `{ "payments": [ ... ] }`

### `POST /api/payments/webhook`
Receive signed Razorpay webhook events. Mounted with `express.raw({ type: 'application/json' })` **before** `express.json()` so HMAC verification against `RAZORPAY_WEBHOOK_SECRET` uses the exact raw body. **Auth:** Signature header `x-razorpay-signature` (`400` if invalid).

Handled events:
- `payment.captured` — idempotently marks payment captured and grants/extends plan without duplicating records.
- `payment.failed` — marks `created` payment as `failed` with reason without changing the user's current plan.
- `refund.processed` (and `payment.refunded`) — marks payment `refunded` and downgrades the account to `starter` unless a newer active captured payment exists.

---

## Common Error Status Codes

| Status | Meaning |
| --- | --- |
| `400` | Validation error, malformed ObjectId, invalid OTP/reset token, invalid payment/webhook signature, or invalid date range |
| `401` | Missing, invalid, or expired JWT / invalid login credentials |
| `403` | Unverified email, CSRF Origin mismatch, insufficient permission, or plan quota exceeded |
| `404` | Resource or route not found |
| `409` | Duplicate email/member or project cannot be deleted while it contains tasks |
| `429` | Rate limit or OTP lockout exceeded |
| `500` / `503` | Server error (generic message in production) or missing external gateway configuration (e.g., Razorpay keys) |
