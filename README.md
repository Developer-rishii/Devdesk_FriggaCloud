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

## Verification

```sh
npm run build --prefix client
npm test --prefix server
```

