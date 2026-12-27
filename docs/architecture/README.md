# Frontend Architecture

## Goals

Build a maintainable, accessible, fast photography portfolio that can evolve from a public gallery into a configurable multi-photographer platform without coupling presentation code to Google Drive or Apps Script.

## System boundaries

```text
Visitor browser
    |
    v
React + TypeScript SPA (Vercel)
    |
    | HTTPS JSON API
    v
Spring Boot REST API (Render)
    |
    v
Google Apps Script integration
    |                 |
Google Drive      Google Sheets
(media)           (site settings/content)
```

The browser must never call Google Apps Script or Google Drive directly. The Spring Boot API is the single integration boundary. This keeps provider details out of the UI and allows the backend to validate, normalize, cache, and rate-limit requests.

## Application layers

1. **App shell** — routing, global providers, error boundaries, and page layouts.
2. **Pages** — route-level composition only; avoid embedding API and domain logic in pages.
3. **Features** — cohesive user capabilities such as gallery, events, about, and contact.
4. **Shared UI** — accessible, reusable visual primitives with no business-specific data fetching.
5. **Services** — typed API client, request handling, and transport concerns.
6. **Domain types** — normalized frontend contracts for folders, media, settings, and contact submissions.

## Current directory convention

```text
src/
  app/                 # App composition, routes, providers
  pages/               # Route-level page components
  features/            # Feature-owned UI and behavior as features are introduced
  components/          # Shared visual components as they are introduced
  lib/
    api/               # HTTP transport and normalized API errors
  services/
    api/               # Backend endpoint functions and payload validation
  types/               # Frontend domain contracts
  styles/              # Design tokens and global styles
tests/                 # Node built-in test-runner tests
docs/
  architecture/
  development/
  deployment/
```

Feature code owns its components and feature-specific README. Shared code is promoted only when at least two features genuinely need it.

## API client and contracts

The transport layer is implemented in `src/lib/api`:

- `api-client.ts` owns base URL handling, Fetch requests, JSON parsing, timeout, cancellation, and error normalization.
- `api-error.ts` defines stable error codes for configuration, network, HTTP, timeout, cancellation, and invalid-response failures.
- The default request timeout is 10 seconds. Endpoint calls may pass an `AbortSignal` to cancel work when a view is no longer active.
- Error messages shown to the application do not include raw upstream response bodies.

Endpoint functions live in `src/services/api`. They validate unknown JSON before returning typed domain data. Current gallery contracts match the deployed API:

- `GalleryFolder`: `id`, `name`
- `GalleryImage`: `id`, `name`, `mimeType`, `imageUrl`

The image URL validator requires an absolute HTTPS URL. The settings endpoint is not yet consumed because its Apps Script route is pending completion.

The client uses the public `VITE_API_BASE_URL` setting when it is non-empty. During local development, an empty value makes the client request relative `/api/*` paths, which Vite proxies to the Spring Boot API. Production deployments must set `VITE_API_BASE_URL` to the public API origin. Do not put credentials or provider URLs containing secrets into Vite variables.

## API client principles

- Use one configured HTTP client. Use the absolute `VITE_API_BASE_URL` in production and relative `/api/*` paths through the Vite proxy in local development.
- Keep endpoint paths and response types centralized under `src/services/api`.
- Validate untrusted API payloads at the boundary before rendering.
- Normalize backend response differences inside services; UI components consume stable domain models.
- Use explicit loading, empty, retryable-error, and not-found states.
- Apply request timeouts and cancellation for route changes.
- Do not silently convert API failures into empty galleries.

## Gallery page behavior

`src/pages/home/HomePage.tsx` composes the home introduction and gallery browsing experience. It uses the typed functions in `src/services/api/gallery-api.ts` and does not construct API URLs or call external providers directly.

- Folder loading and image loading are independent states so the page can communicate which part is waiting or has failed.
- The first returned folder is selected by default. Selecting another folder triggers a new image request.
- Each effect owns an `AbortController`; cleanup cancels the request on folder changes and unmount. Results from an aborted request are ignored.
- Network, server, timeout, configuration, and invalid-response failures are converted to safe visitor-facing copy by `src/pages/home/gallery-ui.ts`. Raw backend messages are never rendered.
- Empty folder lists and empty image lists are distinct from request failures.
- Images are lazy-loaded, use meaningful alt text, and reserve a consistent portrait aspect ratio to reduce layout shift.

## Media strategy

- Prefer backend-provided, browser-safe media URLs; do not expose Drive credentials or service-account data.
- Use responsive image dimensions, lazy loading below the fold, and explicit width/height or aspect ratios to reduce layout shift.
- Load full-resolution media only in the viewer.
- Support keyboard navigation, focus management, escape-to-close, and reduced-motion preferences in the lightbox.
- Video playback must use native accessible controls and must not autoplay with sound.

## Security and privacy

- Treat all browser input and API responses as untrusted.
- Never put secrets in Vite environment variables or client bundles.
- Contact submissions must be validated and rate-limited by the backend; frontend validation is for usability, not security.
- Do not add admin authentication or authorization in the frontend alone. Authorization must be enforced by the backend.
- Restrict CORS on the backend to the real production and approved preview origins.
- Avoid logging personal contact details or full request payloads.

## Performance and accessibility

- Use semantic HTML, keyboard operability, visible focus, sufficient contrast, and meaningful image alternative text.
- Lazy-load route-level features and non-critical media as the app grows.
- Reserve media space to prevent cumulative layout shift.
- Respect `prefers-reduced-motion`.
- Measure production performance with Lighthouse before launch; optimize based on measurements rather than arbitrary effects.

## Quality strategy

- Unit tests cover API request construction, HTTP/network failures, timeout, cancellation, and response validation.
- Add component and integration tests as interactive features are introduced.
- Add end-to-end smoke tests for primary visitor journeys before public launch.
- CI runs typecheck, lint, unit tests, and production build.

## Architecture decision log

| Decision | Choice | Reason |
| --- | --- | --- |
| Frontend/backend separation | Separate repositories | Independent deployments and clear ownership. |
| Browser integration | Spring Boot API only | No direct Google provider access from the browser. |
| UI framework | React + TypeScript | Component reuse and compile-time contracts. |
| Build tool | Vite | Fast local development and static production output. |
| HTTP transport | Native Fetch | Browser standard; avoids unnecessary dependency. |
| Unit test runner | Node built-in test runner | No extra test framework dependency; Node 22 is already required. |
| Hosting | Vercel frontend + Render API | Low-cost/free-tier-friendly deployment path. |
| Content model | Backend-normalized domain models | Avoid coupling UI to Drive folder structures. |

## Future architecture checkpoints

Before introducing multi-tenant support, define tenant identity, authorization, storage isolation, quotas, and audit requirements in the backend. A frontend-only tenant switch is not a security boundary.
