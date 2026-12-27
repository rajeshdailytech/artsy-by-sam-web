# Artsy By Sam — Web

A responsive photography and film portfolio for Artsy By Sam. The frontend is built with React, TypeScript, Vite, and Tailwind CSS and consumes the separately deployed Spring Boot API.

> **Status:** Production foundation. Public gallery, media delivery, event pages, configurable content, and contact workflows will be delivered through focused follow-up pull requests.

## Technology

- React + TypeScript (strict mode)
- Vite and Tailwind CSS
- React Router
- ESLint and GitHub Actions
- Vercel frontend deployment with the existing Spring Boot API hosted separately

## Requirements

- Node.js 22 or newer
- npm 10 or newer

## Local setup

```bash
git clone https://github.com/rajeshdailytech/artsy-by-sam-web.git
cd artsy-by-sam-web
cp .env.example .env
npm ci
npm run dev
```

Use `npm ci` for local setup and CI. It installs the exact dependency tree recorded in the committed `package-lock.json` and fails if the lockfile and package manifest are out of sync. When intentionally changing dependencies, run `npm install`, review the resulting manifest and lockfile changes, run the quality checks, and commit both files together.

Vite prints the local development URL (normally http://localhost:5173).

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | For API features | Public base URL of the Artsy By Sam API. |
| `VITE_SITE_URL` | Recommended | Canonical public website URL. |

Only public configuration belongs in `VITE_*` variables. Vite embeds these values into browser assets. **Never store credentials, private keys, or admin secrets in them.**

## Available commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the exact dependency tree from the lockfile. |
| `npm run dev` | Start local development server. |
| `npm run typecheck` | Run strict TypeScript checks. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Create the optimized production bundle. |
| `npm run preview` | Preview the production bundle locally. |
| `npm run format:check` | Check Prettier formatting. |

## Architecture and documentation

- [Frontend architecture](docs/architecture/README.md) — boundaries, folder conventions, API strategy, security, accessibility, and decisions.
- [Development and CI guide](docs/development/README.md) — reproducible installs, local verification, and GitHub Actions.
- [Deployment guide](docs/deployment/README.md) — Vercel configuration, backend CORS expectations, and release checklist.

Every feature or infrastructure PR must update this root README and the relevant module README. New modules must document purpose, responsibilities, configuration, usage, failure states, and verification steps.

## Planned production topology

```text
Browser
  └── React SPA (Vercel)
        └── HTTPS JSON API
              └── Spring Boot API (Render)
                    └── Google Apps Script
                          ├── Google Drive (media)
                          └── Google Sheets (site content/settings)
```

The browser must communicate with the Spring Boot API only. It must not access Google Apps Script or Drive directly. This keeps provider credentials and integration details outside the public client.

## Quality gates

Pull requests targeting `main` run a clean, lockfile-based dependency install, TypeScript checks, ESLint, and a production build through GitHub Actions. The workflow uses npm's cache keyed by `package-lock.json`. Feature PRs must add or update automated tests as behavior is introduced. Production readiness will be established incrementally with tested API contracts, accessibility checks, performance budgets, and end-to-end smoke tests.
