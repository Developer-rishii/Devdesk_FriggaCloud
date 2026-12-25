# Working with CodeZero

Use this repository's existing structure and conventions when making changes.
Keep client and server responsibilities separate, and avoid adding application
features as part of setup-only changes.

Before implementing a larger change, describe its scope and plan, then wait for
approval. Keep changes focused, preserve unrelated work, and run the relevant
client build or server tests before reporting completion.

## Activity 1: Project Architecture and Setup

- **Task:** Initial MERN structure for DevDesk
- **Prompt:** Set up the initial project structure for DevDesk, a MERN stack developer task and issue management app. Create a "client" folder (React with Vite) and a "server" folder (Node.js with Express). client/src: assets, components (common, dashboard, projects, tasks), pages, layouts, context, hooks, services, utils. server/src: config, controllers, middleware, models, routes, services, validators, utils and server.js. Also create server/tests. In the root, add .gitignore, README.md and CODE0_USAGE.md. Add .env.example for the server. Add a basic MongoDB connection with Mongoose and one health check API. Make sure to follow a structured and maintainable project architecture. Only do the initial setup. Do not build any features yet. Show me the plan before making changes.
- **How Code0 helped:** Planned and created client/server folders, Express + Mongoose base, health API and ESLint.
- **Issue faced:** `npm install --prefix client` failed on Windows, so I ran the commands inside each folder.
- **What I verified:** npm install, client build, server health test (1/1).
- **Pending:** MongoDB startup, npm audit findings, Prettier.
- **Outcome:** Base project structure ready.

