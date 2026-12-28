# Artsy By Sam — Web

A responsive photography and film portfolio for Artsy By Sam. The frontend uses React, TypeScript, Vite, and Tailwind CSS and consumes the separately deployed Spring Boot API.

> **Current milestone:** production API client and live gallery browsing foundation. The accessible media viewer, configurable website settings, event pages, and contact workflow will be added in focused follow-up pull requests.

## 1. Technology and requirements

- React 19 and TypeScript (strict mode)
- Vite 7 and Tailwind CSS 4
- React Router 7
- Native Fetch API (no additional HTTP client dependency)
- Node.js 22.6 or newer and npm 10 or newer
- Node's built-in test runner (no separate test framework dependency)

## 2. Architecture

```text
Visitor browser
  └── React + TypeScript SPA (Vercel)
        └── HTTPS JSON API
              └── Spring Boot API (Render)
                    └── Google Apps Script
                          ├── Google Drive (gallery media)
                          └── Google Sheets (website settings; upcoming)
```

The browser must call the Spring Boot API only. It must not call Apps Script or Google Drive directly. Provider credentials and integration details remain on the backend.

### Frontend source layout

```text
src/
├── app/                 # Application routes and composition
├── components/          # Shared visual components (as introduced)
├── features/            # Feature-owned UI and behavior
├── lib/
│   └── api/             # HTTP transport and normalized API errors
├── pages/               # Route-level pages
├── services/
│   └── api/             # Backend endpoint functions and payload validation
├── styles/              # Global styles and design tokens
└── types/               # Frontend domain contracts
tests/                   # Node built-in test-runner tests
docs/
├── architecture/
├── development/
└── deployment/
```

### API integration currently available

| Function | Backend request | Response |
| --- | --- | --- |
| `getGalleryFolders()` | `GET /api/folders` | `GalleryFolder[]` |
| `getGalleryImages(folderId)` | `GET /api/images?folderId=...` | `GalleryImage[]` |

The frontend contracts are based on the deployed API responses:

- Folder: `{ id: string, name: string }`
- Image: `{ id: string, name: string, mimeType: string, imageUrl: string }`

Image URLs are validated as absolute HTTPS URLs before they reach presentation code. The home page loads folders and their images through these endpoint functions; it never calls Apps Script or Drive directly. The settings endpoint is intentionally not integrated yet because the Apps Script Google Sheets settings route has not been completed.

For local development, leave `VITE_API_BASE_URL` empty. The Vite development server proxies same-origin `/api/*` requests to the deployed Spring Boot API. In Vercel, set `VITE_API_BASE_URL` to the public Spring Boot API origin.

### Gallery browsing behavior

- Gallery folders are loaded on page entry and shown as selectable category controls.
- The first available folder is selected by default; visitors can switch folders without leaving the page.
- Images use a responsive two/three-column grid, lazy loading, descriptive alternative text, and fixed aspect ratios.
- Folder and image requests expose loading, empty, and safe error states with retry actions.
- Each request is cancelled when the selected folder changes or the page unmounts, preventing stale responses from replacing the current gallery.

### Image delivery and failure handling

- Gallery images retain native browser lazy loading and asynchronous decoding, so off-screen photographs do not compete with initially visible content.
- The responsive `sizes` hint describes the two-column mobile and three-column desktop grid, helping the browser choose an appropriate resource size when the source supports responsive variants.
- If an individual image URL fails (for example, because an upstream Drive link is temporarily unavailable), its card displays an accessible fallback instead of a broken-image icon. Other gallery images remain visible.
- Image failures are isolated to their own cards; they do not trigger a full gallery API reload. Use the gallery retry action only when the metadata/API request itself fails.
- The frontend does not rewrite Google Drive URLs, proxy image bytes, or introduce a new storage provider. The existing backend-provided HTTPS `imageUrl` remains the source of truth.

The current API contract returns one image URL per item, not a set of responsive image variants. The `sizes` hint improves browser selection when an upstream URL provides suitable responsive resources, but does not resize or compress an original Drive image. True thumbnail generation and CDN delivery remain separate future infrastructure work.

### API client behavior

- Reads the public API origin from `VITE_API_BASE_URL`.
- Uses native Fetch and sends `Accept: application/json`.
- Enforces a 10-second request timeout by default.
- Supports caller-provided `AbortSignal` cancellation.
- Normalizes configuration, network, HTTP, timeout, cancellation, and invalid-payload failures into `ApiError`.
- Validates untrusted JSON at the service boundary.
- Does not expose upstream response bodies in user-facing error messages.

## 3. First-time local setup

Clone the repository and install the exact dependency tree from the committed lockfile:

```bash
git clone https://github.com/rajeshdailytech/artsy-by-sam-web.git
cd artsy-by-sam-web
cp .env.example .env
npm ci
```

Edit `.env` and set the public API origin:

```dotenv
VITE_API_BASE_URL=
VITE_SITE_URL=http://localhost:5173
```

Start the local development server:

```bash
npm run dev
```

Vite normally serves the application at http://localhost:5173.

## 4. Environment configuration and security

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | No for local development; yes in production | Leave empty locally to use the Vite `/api` proxy. Set the public Spring Boot API origin in Vercel. |
| `VITE_SITE_URL` | Recommended | Canonical website origin used by site metadata. |

**Important:** every `VITE_*` variable is embedded in browser assets and is public. Never place `GOOGLE_SCRIPT_URL`, credentials, API keys, private keys, or admin secrets in frontend environment variables. `GOOGLE_SCRIPT_URL` belongs only in the Spring Boot backend's server-side environment.

The local Vite proxy avoids browser CORS for local development. The deployed Vercel frontend calls the backend directly, so the backend must allow the deployed Vercel origin and approved custom domain through its CORS configuration. Do not use wildcard CORS with credentials.

## 5. Commands

Run these from the repository root:

| Command | Purpose |
| --- | --- |
| `npm ci` | Reproducible install from `package-lock.json`. |
| `npm run dev` | Start Vite development server. |
| `npm test` | Run API client tests using Node's built-in test runner. |
| `npm run typecheck` | Run strict TypeScript checks. |
| `npm run lint` | Run ESLint. |
| `npm run build` | Typecheck and create the optimized production bundle. |
| `npm run preview` | Preview the production bundle locally. |
| `npm run format:check` | Check Prettier formatting. |

Run the complete local verification sequence before raising a PR:

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
```

## 6. Step-by-step feature and pull request workflow

Use a focused branch for every feature. Do not commit directly to `main`.

```bash
git switch main
git pull origin main
git switch -c feature/NNN-short-description
```

Implement the feature and tests. Update this root README and the relevant documentation in the same change. For new modules, document purpose, responsibilities, configuration, usage, failure states, and verification.

Run all verification commands:

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
git status
git diff --check
git diff
```

Commit and push:

```bash
git add .
git commit -m "feat: describe the change"
git push -u origin feature/NNN-short-description
```

Open a pull request from the feature branch into `main`. Include the feature summary, implementation decisions, test evidence, configuration changes, screenshots when UI changes, and any known limitations. Wait for GitHub Actions to pass and review the diff before merging. Delete the feature branch after merge if desired.

### GitHub authentication

If pushing uses the wrong GitHub account, inspect and switch the CLI account:

```bash
gh auth status
gh auth switch --user rajeshdailytech
gh auth setup-git
```

Then retry the push command.

## 7. CI checks

GitHub Actions runs for pull requests targeting `main` and pushes to `main`. The workflow uses Node.js 22 and `npm ci`, then runs:

1. TypeScript typecheck
2. ESLint
3. Unit tests
4. Production build

A PR is not ready to merge until the checks pass and the changes have been reviewed.

## 8. Deployment

The frontend is deployed on Vercel; the Spring Boot API is deployed separately on Render.

1. Import `rajeshdailytech/artsy-by-sam-web` into Vercel.
2. Set the Vercel build command to `npm run build` and output directory to `dist`.
3. Configure `VITE_API_BASE_URL` to the deployed Spring Boot API origin.
4. Configure `VITE_SITE_URL` to the canonical production website URL.
5. Redeploy after changing Vite environment variables because they are embedded at build time.
6. Confirm the backend CORS allowlist includes the production frontend origin.
7. Smoke-test the deployed site and the gallery API endpoints.

Do not add backend-only environment variables to Vercel.

See [deployment guide](docs/deployment/README.md) for the release checklist.

## 9. Documentation map

- [Frontend architecture](docs/architecture/README.md) — boundaries, API client, media, security, accessibility, and decisions.
- [Development and CI guide](docs/development/README.md) — local setup, tests, verification, dependencies, Git, and pull requests.
- [Deployment guide](docs/deployment/README.md) — Vercel configuration, backend CORS expectations, and release checklist.

Every feature, configuration, deployment, or infrastructure PR must update this README and the relevant module documentation. The repository should remain understandable to a developer joining the project later.

## 10. Planned milestones

- [x] React/Vite/TypeScript foundation and CI
- [x] Centralized API client and gallery response contracts
- [x] Gallery folder and image UI with loading, empty, and retry states
- [x] Responsive gallery image loading and per-image failure fallback
- [ ] Accessible lightbox
- [ ] Google Sheets-backed theme, gallery, social, and contact settings
- [ ] Events and photographer/about pages
- [ ] Contact form with backend validation and abuse protection
- [ ] SEO, accessibility, performance, and end-to-end release checks
- [ ] Multi-photographer tenancy (requires backend identity, authorization, and storage isolation)
