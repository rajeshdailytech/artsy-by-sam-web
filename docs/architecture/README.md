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

## Planned directory convention

```text
src/
  app/                 # App composition, routes, providers
  pages/               # Route-level page components
  features/
    gallery/           # Gallery grid, viewer, media filters
    events/            # Event listing and detail
    about/             # Photographer profile and story
    contact/           # Contact form and validation
  shared/
    components/        # Header, footer, buttons, loading and error states
    hooks/             # Reusable UI hooks
    lib/               # Small framework-independent utilities
  services/
    api/               # Typed HTTP client and endpoint functions
  styles/              # Design tokens and global styles
  test/                # Test setup and shared test utilities
docs/
  architecture/
  deployment/
```

Feature code owns its components and feature-specific README. Shared code is promoted only when at least two features genuinely need it.

## API client principles

- Use one configured HTTP client with a single base URL from `VITE_API_BASE_URL`.
- Keep endpoint paths and response types centralized under `src/services/api`.
- Validate untrusted API payloads at the boundary before rendering. Runtime schemas will be introduced with the API integration PR.
- Normalize backend response differences inside services; UI components consume stable domain models.
- Use explicit loading, empty, retryable-error, and not-found states.
- Apply request timeouts and cancellation for route changes.
- Do not silently convert API failures into empty galleries.

The exact TypeScript contracts must be based on observed responses from the deployed API, not guessed in advance.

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

- Unit/component tests for formatting, API mapping, and interactive components.
- Integration tests for feature flows and error states.
- End-to-end smoke tests for primary visitor journeys before public launch.
- CI must run typecheck, lint, tests, and production build. Security/dependency scanning is added as the project matures.

## Architecture decision log

| Decision | Choice | Reason |
| --- | --- | --- |
| Frontend/backend separation | Separate repositories | Independent deployments and clear ownership. |
| Browser integration | Spring Boot API only | No direct Google provider access from the browser. |
| UI framework | React + TypeScript | Component reuse and compile-time contracts. |
| Build tool | Vite | Fast local development and static production output. |
| Hosting | Vercel frontend + Render API | Low-cost/free-tier-friendly deployment path. |
| Content model | Backend-normalized domain models | Avoid coupling UI to Drive folder structures. |

## Future architecture checkpoints

Before introducing multi-tenant support, define tenant identity, authorization, storage isolation, quotas, and audit requirements in the backend. A frontend-only tenant switch is not a security boundary.
