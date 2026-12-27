# Local Development Guide

This guide explains how a new contributor can set up the Artsy By Sam frontend on a fresh computer.

## 1. Install prerequisites

Install:
- Git
- Node.js 22 LTS or newer
- npm 10 or newer
- A code editor (VS Code is a convenient option)

Check the installation in Terminal:

```bash
git --version
node --version
npm --version
```

Node should report v22 or newer. If your machine has an older Node version, install Node 22 LTS from https://nodejs.org/ or use a version manager such as nvm.

## 2. Clone the project

```bash
git clone https://github.com/rajeshdailytech/artsy-by-sam-web.git
cd artsy-by-sam-web
```

If you are contributing changes, create a branch before editing:

```bash
git checkout -b feature/short-description
```

## 3. Install project packages

```bash
npm install
```

For a clean reproducible install when `package-lock.json` is committed, use:

```bash
npm ci
```

Do not delete or ignore the lockfile. Commit lockfile changes whenever dependencies change.

## 4. Configure environment

Create your local environment file:

macOS/Linux:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Set local values in `.env`:

```dotenv
VITE_API_BASE_URL=https://artsy-by-sam-api.onrender.com
VITE_SITE_URL=http://localhost:5173
```

The API URL is the base URL of the deployed Spring Boot API. Do not append an endpoint such as `/api/images` unless the frontend configuration explicitly requires it.

All `VITE_*` variables are public and can be read by website visitors. Never place credentials or secrets in this file. Keep real local-only values in `.env.local` if needed; do not commit local environment files.

## 5. Start the website

```bash
npm run dev
```

Open http://localhost:5173 (or the exact URL Vite prints). Leave the terminal running. Press `Ctrl+C` to stop the server.

If port 5173 is already occupied, Vite may print a different port. Use the printed URL.

## 6. Validate before opening a pull request

Run:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

To inspect the production build locally:

```bash
npm run preview
```

Use the URL printed by the preview server. Stop it with `Ctrl+C`.

## 7. Understand API connectivity

The frontend talks to the Spring Boot API, not directly to Apps Script or Google Drive. The backend must:
- Be deployed and healthy.
- Have its own required environment variables configured in Render.
- Allow the local origin `http://localhost:5173` through its CORS allowlist.

Backend health check:

`https://artsy-by-sam-api.onrender.com/api/health`

If the browser shows a CORS error, it must be fixed in the backend CORS configuration. Changing frontend code or disabling browser security is not the solution.

## 8. Common problems

| Problem | Resolution |
| --- | --- |
| `node` or `npm` not found | Install Node.js and reopen the terminal. |
| Unsupported Node version | Switch to Node.js 22 or newer. |
| Dependencies fail to install | Check network access and Node version; retry `npm ci` if lockfile exists, otherwise `npm install`. |
| Environment variable is missing | Check spelling in `.env`; restart `npm run dev`. |
| API request fails | Check backend health, Render logs, API URL, and backend CORS allowlist. |
| Port is busy | Use the alternate URL Vite prints or stop the process using port 5173. |
| Build fails but dev server works | Run `npm run typecheck` and inspect the first TypeScript/build error. |

## 9. Pull request workflow

1. Sync your branch with the latest `main`.
2. Create a focused branch for one change.
3. Implement the feature and tests.
4. Update the root README and the relevant feature/module README.
5. Run typecheck, lint, formatting check, and build.
6. Push your branch and open a PR against `main`.
7. Wait for GitHub Actions and address failures before merging.

Never commit `.env`, `.env.local`, access tokens, or service credentials.
