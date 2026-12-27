# Deployment Guide

## Current deployment plan

- Frontend: Vercel, connected to this GitHub repository.
- Backend: existing Spring Boot API deployed separately on Render.
- Build output: `dist/`.

## Vercel project settings

Configure the Vercel project with:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Root directory | `./` |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | 22.x |

Use `npm ci` so Vercel installs the dependency versions committed in `package-lock.json`. If the package manifest and lockfile become inconsistent, update and commit both rather than switching deployment back to `npm install`.

Add these environment variables in Vercel for Production and Preview as appropriate:

- `VITE_API_BASE_URL` — backend API base URL.
- `VITE_SITE_URL` — canonical production website URL.

Do not add backend secrets to Vercel frontend variables.

## SPA routing

When routes beyond `/` are introduced, configure the hosting platform to rewrite application routes to `index.html`. Verify direct navigation and browser refresh on nested routes.

## Backend requirements

The Spring Boot API must allow HTTPS requests from the production domain and approved preview domains through a narrowly scoped CORS policy. Do not use wildcard origins with credentials.

## Release checklist

- [ ] CI passes on the exact commit to be released.
- [ ] Production environment variables are present.
- [ ] Backend health endpoint is healthy.
- [ ] CORS allows the production frontend origin.
- [ ] Homepage and all primary routes load on refresh.
- [ ] Images and videos load without exposing private credentials.
- [ ] Contact form validation and backend protections are verified before enabling submissions.
- [ ] Lighthouse and accessibility smoke checks are reviewed.
- [ ] Rollback target is known.

Detailed platform screenshots and custom-domain/DNS instructions will be added when the production domain and Vercel project are configured.
