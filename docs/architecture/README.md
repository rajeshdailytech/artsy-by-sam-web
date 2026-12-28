# Frontend Architecture

## System boundaries

```text
Visitor browser → React + TypeScript SPA (Vercel)
                → Spring Boot REST API (Render)
                → Google Apps Script → Google Drive / Google Sheets
```

The browser calls the Spring Boot API only. Provider credentials, Apps Script URLs, authorization, validation, caching, and rate limiting remain server-side.

## Application layers

1. App shell: routing, providers, and layouts.
2. Pages: route-level composition.
3. Features: cohesive visitor capabilities such as gallery, events, about, and contact.
4. Shared UI: accessible reusable presentation primitives.
5. Services: typed API client and transport.
6. Domain types: normalized folders, media, settings, and submission contracts.

## Current source layout

```text
src/
  app/
  pages/
  features/
  components/
  lib/api/
  services/api/
  types/
  styles/
tests/
docs/
```

## API client and gallery contracts

The transport layer in `src/lib/api` owns base URL handling, Fetch, JSON parsing, timeout, cancellation, and normalized errors. Endpoint functions in `src/services/api` validate unknown JSON before returning typed domain data.

- Folder: `{ id, name }`
- Image: `{ id, name, mimeType, imageUrl }`
- Image URLs must be absolute HTTPS URLs.
- The homepage calls `getGalleryFolders` and `getGalleryImages`; it does not construct provider URLs or call Apps Script.
- The first available folder is selected by default. Folder changes cancel stale image requests.
- Loading, empty, safe error, and retry states are distinct.
- Settings are not consumed until the corresponding backend route is verified.

## Classic editorial design

The visitor-facing site uses one fixed classic visual identity. It does not offer template selection or dynamic theme switching.

- Global tokens and typography are in `src/styles/global.css`.
- Warm ivory, charcoal, and muted bronze create a restrained editorial palette.
- Playfair Display is reserved for expressive headings; DM Sans is used for body text, navigation, and captions.
- `src/pages/home/HomePage.tsx` composes the header, image-led hero, live gallery categories and grid, About section, closing call-to-action, and footer.
- The hero uses the first image in the selected gallery and falls back to a branded neutral placeholder if unavailable.
- Gallery images are lazy-loaded and reserve a portrait aspect ratio; individual failures do not break the rest of the gallery.
- Responsive layouts support narrow mobile screens, visible keyboard focus, and reduced-motion preferences.

## Media and accessibility strategy

- Use backend-provided browser-safe media URLs.
- Lazy-load below-the-fold media and reserve layout space.
- Implement an accessible viewer separately: keyboard navigation, focus management, Escape-to-close, and reduced-motion support.
- Video must use native controls and must not autoplay with sound.
- Use semantic landmarks, descriptive alternative text, visible focus, and sufficient contrast.

## Security and privacy

- Treat browser input and API responses as untrusted.
- Never put secrets in Vite environment variables or client bundles.
- Contact submissions require backend validation and abuse protection.
- Frontend-only admin controls are not an authorization boundary.
- Restrict backend CORS to production and approved preview origins.
- Avoid logging personal contact details or full request payloads.

## Quality strategy

CI runs typecheck, lint, unit tests, and production build. Add component and end-to-end tests as visitor interactions grow. Run Lighthouse against the deployed site before production promotion.

## Architecture decisions

| Decision | Choice | Reason |
| --- | --- | --- |
| Frontend/backend | Separate repositories | Independent deploys and clear ownership |
| Browser integration | Spring Boot API only | No direct provider access |
| UI | React + TypeScript | Component reuse and typed contracts |
| Build | Vite | Fast development and static output |
| HTTP | Native Fetch | Browser standard |
| Design | One classic editorial direction | Consistent brand and low maintenance |
| Hosting | Vercel + Render | Cost-conscious deployment |

## Future multi-tenant checkpoint

Before multi-tenant support, define tenant identity, authorization, storage isolation, quotas, and audit requirements in the backend. A frontend-only tenant switch is not a security boundary.
