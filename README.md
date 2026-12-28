# Artsy By Sam — Web

A responsive photography portfolio built with React, TypeScript, Vite, and Tailwind CSS. It consumes the separately deployed Spring Boot API.

## Technology and requirements

- React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7
- Node.js 22.6 or newer; npm 10 or newer
- Native Fetch API and Node's built-in test runner

## Architecture

```text
Visitor browser → React SPA (Vercel) → Spring Boot API (Render)
                                      → Google Apps Script
                                          → Google Drive (gallery media)
                                          → Google Sheets (settings; planned)
```

The browser calls the Spring Boot API only. It must not call Apps Script or Google Drive directly. Provider credentials remain server-side.

### Frontend source layout

```text
src/
├── app/                 # Routes and application composition
├── components/          # Shared visual components
├── features/            # Feature-owned UI and behavior
├── lib/api/             # HTTP transport and normalized API errors
├── pages/               # Route-level pages
├── services/api/        # Backend endpoint functions and payload validation
├── styles/              # Global styles and design tokens
└── types/               # Frontend domain contracts
tests/                   # Node built-in test-runner tests
docs/                    # Architecture, development, and deployment guides
```

### Current API integration

| Function | Request | Response |
| --- | --- | --- |
| `getGalleryFolders()` | `GET /api/folders` | `GalleryFolder[]` |
| `getGalleryImages(folderId)` | `GET /api/images?folderId=...` | `GalleryImage[]` |

Folder contract: `{ id, name }`. Image contract: `{ id, name, mimeType, imageUrl }`. Image URLs are validated as absolute HTTPS URLs. The homepage uses these existing service functions and preserves folder selection, request cancellation, loading, empty, retry, and safe error states. Settings integration is deferred until its backend route is verified.

## Classic editorial design

The public website uses one fixed classic photography design. There is no visitor-facing template picker or dynamic theme switcher.

- Warm ivory (`#F7F5EF`), charcoal (`#292720`), and muted bronze (`#A88B68`).
- Playfair Display editorial headings with DM Sans navigation, captions, and body text.
- Restrained navigation, generous whitespace, fine borders, understated interactions, and photography-led composition.
- Responsive hero, live portfolio categories and grid, editorial About section, closing contact-style section, and footer.
- The hero displays the first image in the selected gallery. If there is no available image, a neutral branded placeholder is shown.
- Gallery items use lazy loading, reserved portrait aspect ratios, descriptive alt text, and per-image failure fallbacks.
- Keyboard focus remains visible and reduced-motion preferences are respected.

The current contact section is intentionally informational. A real enquiry workflow must use a verified contact destination or a backend-backed form; do not add invented email addresses or expose private contact details.

## Local setup

```bash
git clone https://github.com/rajeshdailytech/artsy-by-sam-web.git
cd artsy-by-sam-web
cp .env.example .env
npm ci
npm run dev
```

Set the public API origin in `.env` when needed:

```dotenv
VITE_API_BASE_URL=
VITE_SITE_URL=http://localhost:5173
```

An empty local `VITE_API_BASE_URL` uses the Vite proxy. In Vercel, set it to the deployed Spring Boot API origin.

## Environment and security

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Public Spring Boot API origin; empty locally to use the Vite proxy. |
| `VITE_SITE_URL` | Canonical website origin used by site metadata. |

All `VITE_*` values are public browser assets. Never put credentials, API keys, `GOOGLE_SCRIPT_URL`, or admin secrets in frontend environment variables.

## Verification commands

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
git diff --check
```

## Branch and pull request workflow

Do not commit directly to `main`. Create a focused feature branch from the latest main, implement and test the change, update this README and relevant documentation in the same PR, then open a PR to `main`. Include test evidence, UI screenshots, configuration changes, and known limitations. Wait for CI and review before merging.

## Deployment

The frontend is deployed on Vercel and the Spring Boot API separately on Render.

1. Set Vercel build command to `npm run build` and output directory to `dist`.
2. Set `VITE_API_BASE_URL` to the deployed API origin.
3. Set `VITE_SITE_URL` to the canonical frontend origin.
4. Confirm backend CORS allows the production frontend origin.
5. Redeploy after Vite variable changes; values are embedded at build time.
6. Smoke-test homepage, category selection, and image delivery.

See [architecture](docs/architecture/README.md), [development](docs/development/README.md), and [deployment](docs/deployment/README.md).

## Planned milestones

- [x] React/Vite/TypeScript foundation and CI
- [x] Typed API client and gallery response contracts
- [x] Gallery folder and image browsing with loading/error/retry states
- [x] Classic editorial homepage foundation
- [ ] Accessible lightbox
- [ ] Verified contact details and backend-backed enquiry form
- [ ] Google Sheets-backed website settings
- [ ] Dedicated events and photographer/about pages
- [ ] SEO, accessibility, performance, and end-to-end release checks
- [ ] Multi-photographer tenancy with backend identity and storage isolation
