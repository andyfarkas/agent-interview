# Ticket Desk

A small customer-support dashboard built with React, TypeScript, FastAPI and SQLite.
All customer names and tickets are synthetic. No cloud services, Docker, API keys or sign-in are required.

## Requirements

- Node.js 22.12+ (or a supported newer release) and npm.
- [uv](https://docs.astral.sh/uv/getting-started/installation/). It manages the pinned Python 3.12 environment.
- Internet access for the initial dependency installation.
- Available local ports 5178 and 8000.

## Start

From this directory:

```sh
npm start
```

This installs locked dependencies and starts both servers with automatic reload.
Open **http://127.0.0.1:5178**. API documentation is at **http://127.0.0.1:8000/docs**.
Press Ctrl+C to stop both servers.

To install dependencies ahead of time, run `npm run setup`. After setup, `npm run dev`
starts the app without the installation step.

SQLite runs inside the backend process. The database is created and seeded on first
startup at `backend/data/tickets.sqlite3`; subsequent starts reuse it. Tests use isolated
temporary databases and do not modify the development data. To recreate the seed data,
stop the app, delete that specific database file, and restart.

## Checks

```sh
npm test                 # Backend and frontend tests
npm run test:backend     # API tests only
npm run test:frontend    # UI tests only
npm run check            # All tests, TypeScript checks and frontend build
```

## Structure

```text
backend/app/             API, data models and SQLite access
backend/tests/           API tests
frontend/src/api/        HTTP client and TypeScript API types
frontend/src/features/   UI features and their tests
scripts/                 Local development launcher
tasks/                   Interview task variants
```

The UI calls `/api/tickets` through Vite's development proxy. The API supports status
filtering and pagination. Status and page selections are reflected in the browser URL.
Priority is displayed on each ticket. Select the task variant agreed with your interviewer.
