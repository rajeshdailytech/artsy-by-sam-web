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

## Classic editorial design

The public website uses one fixed classic photography design, not a template picker or dynamic theme switcher.

- Warm ivory (`#F7F5EF`), charcoal (`#292720`), muted bronze (`#A88B68`).
- Playfair Display headings and DM Sans body, navigation, and captions.
- Responsive image-led hero, live gallery categories and grid, About section, closing section, and footer.
- The hero uses the first image in the selected gallery and falls back to a neutral branded placeholder.
- Visible keyboard focus and reduced-motion preferences are supported.

## Gallery and photo viewer

- Gallery folders and images load through the existing `GET /api/folders` and `GET /api/images?folderId=...` API service functions.
- Folder selection, request cancellation, loading, empty, safe error, and retry states are preserved.
- Select a gallery image (or the hero image) to open the full-size photo viewer. The viewer constrains the image to the viewport without cropping it.
- Previous/next controls and keyboard arrow keys navigate the selected folder; Escape closes the viewer.
- The viewer locks background scrolling, provides dialog semantics and accessible control labels, and returns focus to the image that opened it.
- On mobile, the viewer uses the available screen space and touch-friendly controls.
- The **Show photo names / Hide photo names** control toggles image-name captions in the gallery and viewer. Names are shown by default for each page visit; the control does not rename source files or modify backend data.
- Gallery thumbnails use lazy loading, reserved portrait aspect ratios, descriptive alternative text, and per-image failure fallbacks. The hero image is loaded with high fetch priority.

The contact section remains informational until a verified contact destination or backend-backed enquiry form is available. No contact email is invented.

## Local setup

```bash
git clone https://github.com/rajeshdailytech/artsy-by-sam-web.git
cd artsy-by-sam-web
cp .env.example .env
npm ci
npm run dev
```

Set `VITE_API_BASE_URL` to the public Spring Boot API origin in production. Leave it empty locally to use the Vite proxy. `VITE_SITE_URL` is the canonical site origin. All `VITE_*` values are public; never put secrets or `GOOGLE_SCRIPT_URL` in frontend variables.

## Verification

The PR CI typecheck identified strict indexed-access errors in the lightbox focus trap. The focusable-control lookup now explicitly guards missing first/last elements before calling `focus()`.

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
git diff --check
```

## Branch and pull request workflow

Do not commit directly to `main`. Use a focused feature branch, update this README and relevant documentation in the same PR, include test evidence and UI screenshots, wait for CI, and review before merging.

## Deployment

The frontend is deployed on Vercel; the Spring Boot API is deployed separately on Render.

1. Set Vercel build command to `npm run build` and output directory to `dist`.
2. Set `VITE_API_BASE_URL` to the deployed API origin and `VITE_SITE_URL` to the canonical frontend origin.
3. Confirm backend CORS allows the production frontend origin.
4. Redeploy after Vite environment changes and smoke-test gallery loading, image opening, navigation, and mobile layout.

See [architecture](docs/architecture/README.md), [development](docs/development/README.md), and [deployment](docs/deployment/README.md).

## Planned milestones

- [x] React/Vite/TypeScript foundation and CI
- [x] Typed API client and live gallery browsing
- [x] Classic editorial homepage
- [x] Full-size accessible photo viewer with previous/next navigation
- [x] Visitor control to show or hide image-name captions
- [ ] Verified contact details and backend-backed enquiry form
- [ ] Google Sheets-backed website settings
- [ ] Dedicated events and photographer/about pages
- [ ] SEO, accessibility, performance, and end-to-end release checks
- [ ] Multi-photographer tenancy with backend identity and storage isolation


## Nested Google Drive folders

The gallery supports recursive folder navigation when the Apps Script `GET` response for `action=folders` returns a flat array of folder objects with `id`, `name`, and optional `parentId`. Top-level folders omit `parentId` (or return it as `null`); nested folders set `parentId` to their immediate parent's Drive folder ID. The frontend displays top-level folders as gallery selectors, then displays immediate child folders with a breadcrumb path. Selecting any folder loads media from that folder only, so the same navigation supports child and deeper descendant folders.

Existing Apps Script responses containing only `id` and `name` remain compatible and are treated as top-level folders. To enable nested navigation in production, the Apps Script folder-listing action must include the `parentId` field for each nested folder. The Spring Boot API currently forwards the Apps Script JSON response without reshaping it, so no API endpoint or deployment setting changes are required for this response field.
