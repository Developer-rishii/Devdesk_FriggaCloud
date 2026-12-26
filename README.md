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

## Verification

```sh
npm run build --prefix client
npm test --prefix server
```

