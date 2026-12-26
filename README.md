# DevDesk

DevDesk is a MERN-stack developer task and issue management application. This
repository contains a React client and an Express API server.

## Project structure

- `client/` — React application built with Vite.
- `server/` — Express API, Mongoose configuration, and server tests.

The source folders are organized by responsibility. Keep request handling in
controllers and routes, database access in models/services, and shared helpers
in `utils`.

## Getting started

### Client

```sh
npm install --prefix client
npm run dev --prefix client
```

### Server

Copy `server/.env.example` to `server/.env`, set `MONGODB_URI` to a reachable
MongoDB connection string, and then run:

```sh
npm install --prefix server
npm run dev --prefix server
```

The API listens on `PORT` (default `5000`). `GET /api/health` returns the
service health status. The server connects to MongoDB before accepting
connections.

### Email verification and SMTP

Password sign-in and account registration require a one-time code sent to the
address being verified. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`,
`SMTP_USER`, `SMTP_PASS`, and optionally `SMTP_FROM` in `server/.env` (or your
deployment secret manager). For Gmail, use `smtp.gmail.com`, port `465`, secure
TLS, your sender address, and a newly generated Google app password. Never
commit real SMTP credentials. Codes expire after 10 minutes; email requests
have a 60-second resend cooldown and are limited per address.

Authenticated browser writes use the session cookie and must originate from
the configured `CLIENT_URL`; API clients using Bearer tokens are not subject
to the cookie Origin check.

### Unified Authentication & Google OAuth 2.0

DevDesk uses a single unified JWT session system (`devdesk_token` HTTP-only cookie
or `Authorization: Bearer <token>`) across email/password OTP login, password reset,
and Google OAuth 2.0:

- Configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL`
  in `server/.env` (see `server/.env.example`).
- Google OAuth uses stateless HMAC-signed `state` cookies for CSRF protection and
  requires a Google-verified email.
- Existing local email accounts are never auto-linked on Google sign-in; users
  must confirm linking with their existing password (`POST /api/auth/google/link`).
- Forgot password (`POST /api/auth/forgot-password`) sends a 15-minute reset link
  for password-enabled accounts and guides Google-only accounts to sign in with Google
  while returning the same generic response.

#### Authentication Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Start registration & send 6-digit email OTP |
| `POST` | `/api/auth/register/verify` | Verify registration OTP & issue JWT cookie |
| `POST` | `/api/auth/login` | Verify credentials & send 6-digit login OTP |
| `POST` | `/api/auth/login/verify` | Verify login OTP & issue JWT cookie |
| `POST` | `/api/auth/forgot-password` | Request password reset (or Google sign-in notice) |
| `POST` | `/api/auth/reset-password` | Reset password with valid expiring token |
| `GET` | `/api/auth/google` | Initiate Google OAuth 2.0 flow |
| `GET` | `/api/auth/google/callback` | Handle Google callback & issue JWT cookie |
| `POST` | `/api/auth/google/link` | Explicitly link Google account with password |
| `POST` | `/api/auth/logout` | Clear `devdesk_token` cookie |
| `GET` | `/api/auth/me` | Get authenticated user profile |
| `PATCH` | `/api/auth/profile` | Update name, avatar, or cover banner |

## Verification

```sh
npm run build --prefix client
npm test --prefix server
```

