# Frontend Architecture

## System boundaries

```text
Visitor browser → React + TypeScript SPA (Vercel)
                → Spring Boot REST API (Render)
                → Google Apps Script → Google Drive / Google Sheets
```

The browser calls the Spring Boot API only. Provider credentials and integration details remain server-side.

## Application layers

1. App shell: routes, providers, and layouts.
2. Pages: route-level composition.
3. Features: gallery, events, about, and contact.
4. Shared UI: accessible reusable presentation.
5. Services: typed API client and transport.
6. Domain types: normalized folders, media, settings, and submissions.

## Gallery API contract

The homepage uses the existing typed API functions:

- `getGalleryFolders()` → `GET /api/folders` → `GalleryFolder[]`
- `getGalleryImages(folderId)` → `GET /api/images?folderId=...` → `GalleryImage[]`

Folder data contains `id` and `name`; image data contains `id`, `name`, `mimeType`, and an absolute HTTPS `imageUrl`. The page preserves cancellation, loading, empty, safe error, and retry behavior. It does not call Apps Script or Drive directly.

## Classic editorial design

The visitor-facing site uses one fixed classic visual identity: warm ivory, charcoal, muted bronze, Playfair Display headings, and DM Sans interface typography. It does not offer template selection or dynamic theme switching.

`src/pages/home/HomePage.tsx` composes the image-led hero, gallery, About and closing sections. The hero uses the first image in the selected folder and has a branded fallback.

## Full-size photo viewer

- Clicking the hero image or a gallery thumbnail opens the selected image in a modal viewer.
- The source URL is used directly; `object-fit: contain` and viewport constraints preserve the complete photo rather than cropping it.
- Previous/next buttons and Left/Right arrow keys navigate within the currently selected folder and wrap at either end.
- Escape closes the viewer. Clicking the backdrop also closes it.
- The viewer uses `role="dialog"`, `aria-modal="true"`, accessible button labels, a guarded Tab/Shift+Tab focus trap, and focus restoration to the invoking image control.
- Background document scrolling is locked while the viewer is open and restored on close.
- Controls remain available on touch devices and the image scales to the mobile viewport.
- The selected folder changing or its images reloading closes any stale selection.

## Image-name visibility

The gallery toolbar exposes a visitor-facing Show photo names / Hide photo names control. Names are visible by default and the current page state controls both grid captions and the lightbox caption. This presentation-only control does not rename files, alter API data, or persist a backend setting. If a site-wide admin setting is introduced later, it should be delivered through the verified backend settings contract rather than exposing admin configuration in the public client.

## Media and accessibility

- Use backend-provided browser-safe media URLs.
- Lazy-load below-the-fold thumbnails; prioritize the hero image.
- Reserve image aspect ratios to reduce layout shift.
- Use meaningful alt text, visible keyboard focus, semantic landmarks, and reduced-motion support.
- A future video viewer must use native accessible controls and must not autoplay with sound.

## Security and privacy

- Treat browser input and API responses as untrusted.
- Never put secrets in Vite environment variables or client bundles.
- Contact submissions require backend validation and abuse protection.
- Frontend-only admin controls are not an authorization boundary.
- Restrict backend CORS to production and approved preview origins.

## Quality strategy

CI runs typecheck, lint, unit tests, and production build. Add component and end-to-end tests for viewer interactions as the UI test infrastructure grows. Verify keyboard, touch, and reduced-motion behavior before release.

## Architecture decisions

| Decision | Choice | Reason |
| --- | --- | --- |
| Frontend/backend | Separate repositories | Independent deploys |
| Browser integration | Spring Boot API only | No direct provider access |
| UI | React + TypeScript | Reusable typed components |
| Design | One classic editorial direction | Consistent identity |
| Photo viewing | In-page accessible modal | Full photo without route navigation |
| Name visibility | Visitor-side presentation toggle | No unverified settings API dependency |
| Hosting | Vercel + Render | Cost-conscious deployment |

## Future multi-tenant checkpoint

Before multi-tenant support, define tenant identity, authorization, storage isolation, quotas, and audit requirements in the backend. A frontend-only tenant switch is not a security boundary.
