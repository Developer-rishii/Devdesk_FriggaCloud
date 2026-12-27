# DevDesk — Testing Documentation

## 1. Test Strategy & Infrastructure

DevDesk uses **Node.js built-in test runner (`node --test`)** with **Supertest** and an isolated **`mongodb-memory-server`** database (`devdesk_test`) launched by `server/tests/run-tests.js`.

- **No production or Atlas database is touched** during automated tests.
- `server/tests/run-tests.js` injects `NODE_ENV=test`, `TEST_MONGODB_URI`, `MONGODB_URI`, and a test-only `JWT_SECRET` into the child test process, then shuts down the in-memory MongoDB server when tests finish.
- External services are safely isolated in tests:
  - **SMTP / Nodemailer**: `mailService.sendOtpEmail` is stubbed in memory to capture OTP codes without sending real emails.
  - **Razorpay API**: `setRazorpayClientForTest()` injects a fake order creator that records server-sent amounts/currencies while testing real HMAC-SHA256 verification and webhook parsing with test-only secrets.
  - **Rate limiters**: `authRateLimiter` and `loginRateLimiter` skip throttling when `NODE_ENV=test` so tests remain deterministic.
- `unified-auth.test.js` uses its own database name (`devdesk_unified_auth_test`) to prevent parallel collection collisions with `integration.test.js`.

---

## 2. Test Files & Covered Scenarios

| File | Scope | Key Test Cases |
| --- | --- | --- |
| `server/tests/health.test.js` | API Health | `GET /api/health` returns `200` `{ status: 'ok' }`. |
| `server/tests/server-startup.test.js` | Startup Safety | Verifies the server does not start listening when database connection fails. |
| `server/tests/auth.test.js` | Auth & OTP (Unit/API) | Registration/login OTP flow, invalid inputs, 72-byte password cap, duplicate email, incorrect/expired/replayed OTP, SMTP failure handling, Bearer vs cookie precedence, logout cookie clear. |
| `server/tests/unified-auth.test.js` | OAuth & Password Reset | Forgot/reset password lifecycle, generic response for Google-only accounts, new/existing Google OAuth login, no auto-linking of local emails, explicit password linking, tampered OAuth state rejection, sparse unique `googleId` index. |
| `server/tests/project.test.js` | Projects (Unit/API) | Create project defaults, date range validation, visibility for members vs outsiders, owner-only update/delete, add/remove members, auth & ObjectId validation. |
| `server/tests/task.test.js` | Tasks (Unit/API) | Create task with valid project/assignee, reject inaccessible project/invalid assignee, search & filters, creator/owner edit/delete, assignee status permission, invalid ID/status rejection. |
| `server/tests/dashboard.test.js` | Dashboard (Unit/API) | Requires auth, zeroed stats when empty, aggregates metrics from models, gates `weeklyActivity` and `insights.overdueCount` for `starter` users while enabling for `pro`. |
| `server/tests/integration.test.js` | End-to-End MongoDB API | Full register/login/OTP/cookie/logout flows, OTP lockout & resend limits, CSRF Origin checks, project/task CRUD, regex-escaped search, comment CRUD/access/cascade delete, Razorpay unauth `401` checks, server-side INR pricing, Checkout HMAC verify, idempotent `payment.captured` / `payment.failed` / `refund.processed` webhooks, Starter/Pro project & member quota enforcement. |

---

## 3. Input Validation & Error Handling Coverage

- **Zod schemas** (`server/src/validators/`): Validate all bodies, IDs, and query parameters (`name`, `email`, `password` ≤ 72 UTF-8 bytes, 6-digit OTP, image URL/data-URL size, ObjectId format, date ranges, task enums, comment length, paid plan IDs & billing cycles).
- **Global error handler** (`server/src/middleware/error.middleware.js`):
  - Maps `ZodError` → `400` with field-level `errors`.
  - Maps MongoDB duplicate key (`11000`) → `409`.
  - Maps Mongoose `ValidationError` → `400`.
  - Masks `500+` error messages as `"Internal server error"` when `NODE_ENV=production`.
- **Route 404 handler**: Returns JSON `404` for unmatched API routes.

---

## 4. Latest Verified Results

The following commands were executed directly against this repository (branch `feature/razorpay-payment-integration`, merged to `origin/main` as PR #18 / #19):

| Command | Result | Details |
| --- | --- | --- |
| `npm test --prefix server` | **PASS** | `50` tests run, `50` passed, `0` failed, `0` skipped (~10.1s) |
| `npm run lint --prefix server` | **PASS** | Exit code `0`, `0` errors |
| `npm run lint --prefix client` | **PASS** | Exit code `0`, `0` errors |
| `npm run build --prefix client` | **PASS** | Built cleanly with Vite 6 (`dist/` bundle generated) |

### Verification Commands

```sh
npm test --prefix server
npm run lint --prefix server
npm run lint --prefix client
npm run build --prefix client
```

*(Note: Vite emits a non-blocking chunk-size warning for `dist/assets/index-*.js` (~638 kB minified / ~185 kB gzipped) and harmless Rollup annotation notices from `zod/v4`.)*

---

## 5. Known Limitations

- **No automated frontend test suite**: React components, forms, and drag-and-drop interactions are currently verified via ESLint, production build, and manual browser testing (no Vitest/Jest/Playwright suite yet).
- **Live external service verification not automated**:
  - SMTP email delivery (real Gmail App Password / inbox delivery) is stubbed in automated tests.
  - Google OAuth 2.0 consent screen round-trip requires valid live credentials and configured redirect URIs.
  - Razorpay live Test Mode modal checkout and webhook delivery require configured Test Mode keys and a publicly reachable backend URL (e.g., Render).
- **Profile image storage**: Avatar and cover images are stored inline as base64 data URLs (client-compressed) or external HTTP(S) URLs rather than a dedicated cloud storage bucket.
- **Unbuilt enterprise plan items**: Features such as CSV export, audit logs, and SAML SSO are not implemented in the backend API yet.
