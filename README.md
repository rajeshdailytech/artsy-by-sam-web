# Artsy By Sam — Web

A responsive photography and film portfolio for Artsy By Sam. Built with React, TypeScript, Vite, and Tailwind CSS; it consumes the separately deployed Spring Boot REST API.

> **Project status:** Foundation stage. Gallery, event, media-viewer, contact, and admin capabilities are delivered in separate feature PRs. Do not treat this foundation as a completed production website.

## Quick links

- [Local development: complete beginner guide](docs/development/README.md)
- [Vercel deployment: step-by-step guide](docs/deployment/README.md)
- [Frontend architecture and design decisions](docs/architecture/README.md)

## Technology

- React 19 + TypeScript (strict mode)
- Vite + Tailwind CSS
- React Router
- ESLint + Prettier
- GitHub Actions for typecheck, lint, and production build
- Vercel for frontend hosting; Spring Boot API hosted separately on Render

## Requirements

- Node.js 22 LTS or newer (use the same major version locally and in Vercel)
- npm 10 or newer
- Git
- A GitHub account
- A Vercel account for deployment

## Run locally

### 1. Clone the repository

```bash
git clone https://github.com/rajeshdailytech/artsy-by-sam-web.git
cd artsy-by-sam-web
```

### 2. Install dependencies

```bash
npm install
```

If the repository contains `package-lock.json`, use `npm ci` for repeatable clean installs (especially in CI). After changing dependencies, run `npm install` and commit both `package.json` and `package-lock.json`.

### 3. Create your local environment file

macOS/Linux:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Open `.env` and check the public API URL:

```dotenv
VITE_API_BASE_URL=https://artsy-by-sam-api.onrender.com
VITE_SITE_URL=http://localhost:5173
```

These are public browser configuration values. Never put passwords, tokens, Google credentials, or private keys in a `VITE_*` variable. The deployed API must be running and allow the frontend origin through CORS for API-backed features to work.

### 4. Start the development server

```bash
npm run dev
```

Open the URL printed by Vite, normally http://localhost:5173. Keep the terminal running while developing. Stop it with `Ctrl+C`.

### 5. Run checks and verify a production build

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
npm run preview
```

Open the preview URL printed by Vite. The preview command serves the built `dist/` output; it is not a replacement for the development server.

For troubleshooting, environment variable changes require restarting Vite. If dependencies are inconsistent, stop the server and run `npm ci` (when a lockfile exists) or `npm install`.

## Deploy to Vercel

Follow the complete [Vercel deployment guide](docs/deployment/README.md). In short: push the code to GitHub, import this repository in Vercel, select Vite, configure `VITE_API_BASE_URL` and `VITE_SITE_URL`, deploy, then verify the generated URL and API CORS.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Required for API-backed features | Public base URL of the Spring Boot API, without an endpoint path. |
| `VITE_SITE_URL` | Recommended | Canonical website origin; use localhost during local development and the real domain in production. |

Vite exposes `VITE_*` values in the browser bundle. These variables are not secrets.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server. |
| `npm run typecheck` | Run strict TypeScript checks. |
| `npm run lint` | Run ESLint. |
| `npm run format:check` | Check Prettier formatting. |
| `npm run build` | Create optimized production assets in `dist/`. |
| `npm run preview` | Preview the production build locally. |

## Architecture

```text
Visitor browser
  └── React SPA (Vercel)
        └── HTTPS JSON API
              └── Spring Boot API (Render)
                    └── Google Apps Script
                          ├── Google Drive (media)
                          └── Google Sheets (site content/settings)
```

The browser must communicate with the Spring Boot API only. It must not call Apps Script or Google Drive directly. See [architecture documentation](docs/architecture/README.md).

## Contribution and documentation rule

1. Create a focused feature branch from the latest `main`.
2. Implement one coherent change.
3. Add or update automated tests and run all relevant checks.
4. Update this root README and the relevant module/documentation README in the same PR.
5. Open a PR and merge only after required CI checks pass and review is complete.

Every new module must document its purpose, responsibilities, setup/configuration, usage, failure states, and verification steps. No feature is complete until its documentation is updated.
