# Development and CI Guide

## Purpose

This guide describes the repeatable local workflow and automated checks for the Artsy By Sam frontend. The repository commits `package-lock.json` so developers, CI, and deployment environments install a consistent dependency tree.

## Requirements

- Node.js 22.6 or newer (the built-in TypeScript stripping flag used by tests is available from Node 22.6)
- npm 10 or newer
- Git
- GitHub CLI (`gh`) is optional but useful for authentication and PR creation

## First-time setup

From the repository root:

```bash
git clone https://github.com/rajeshdailytech/artsy-by-sam-web.git
cd artsy-by-sam-web
cp .env.example .env
npm ci
```

Set only browser-safe values in `.env`:

```dotenv
VITE_API_BASE_URL=
VITE_SITE_URL=http://localhost:5173
```

- `VITE_API_BASE_URL`: leave empty locally to send relative `/api/*` requests through the Vite proxy. Set the public Spring Boot API origin in Vercel for production.
- `VITE_SITE_URL`: canonical website origin.

The Vite development server proxies `/api/*` to `https://artsy-by-sam-api.onrender.com`. This keeps local browser requests same-origin and avoids requiring local backend CORS changes. The proxy is for development only; production requests go directly to the API origin configured in Vercel.

Never put backend credentials, Google Apps Script URLs, private keys, or admin secrets in `VITE_*` variables. These values are embedded in client-side assets. The backend's `GOOGLE_SCRIPT_URL` must remain in the backend hosting environment.

## Daily development

Start the Vite development server:

```bash
npm run dev
```

Vite normally prints http://localhost:5173.

## Test and verification commands

Run the complete sequence before opening a PR:

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
npm run format:check
```

The `npm test` command uses Node's built-in `node:test` runner and imports the TypeScript API client with Node 22's type-stripping support. It does not require Vitest or another test framework. Tests should not make network requests; inject a fetch implementation to cover success and failure behavior deterministically.

Current API client test coverage includes:

- Correct absolute API URL, method, and Accept header construction.
- Relative API paths when the base URL is empty for the Vite development proxy.
- HTTP error normalization without exposing response bodies.
- Invalid JSON and invalid payload handling.
- Network failures.
- Request timeout.
- Caller cancellation.
- Unsafe API paths with both absolute and relative API URL configurations.

The home gallery also has focused unit tests for safe visitor-facing error messages. The UI itself should be verified in a browser against the deployed API: confirm folders load, the first folder is selected, switching folders replaces the image collection, empty folders show an empty state, and failed requests can be retried. Use the browser network panel to confirm that requests go only to the Spring Boot API and that changing folders cancels the previous image request.

All commands must pass. Review generated `dist/` output only as a build artifact; do not commit it unless repository policy explicitly changes.

## API integration

Gallery endpoint functions are in `src/services/api/gallery-api.ts`:

- `getGalleryFolders(signal?)`
- `getGalleryImages(folderId, signal?)`

The transport is in `src/lib/api/api-client.ts`; normalized errors are in `src/lib/api/api-error.ts`; domain contracts are in `src/types/gallery.ts`.

The home page consumes the endpoint functions and provides folder selection, lazy-loaded responsive images, loading placeholders, empty states, safe error messages, and retry controls. It passes an `AbortSignal` to each request and cancels in-flight work when the selected folder changes or the component unmounts.

The deployed API currently exposes:

- `GET /api/folders`
- `GET /api/images?folderId=...`

The API response is validated at runtime. Do not bypass these endpoint functions from React components. Do not integrate `GET /api/settings` until the backend Apps Script settings route returns the documented JSON contract.

### API failure handling

The client exposes stable `ApiError.code` values:

| Code | Meaning | Suggested UI behavior |
| --- | --- | --- |
| `CONFIGURATION` | API base URL or request path is invalid | Show configuration failure; do not retry automatically. |
| `NETWORK` | Browser could not reach the API | Offer retry and check connection/API availability. |
| `HTTP` | API returned a non-success HTTP status | Show a safe error and allow retry where appropriate. |
| `TIMEOUT` | Request exceeded the configured timeout | Offer retry. |
| `ABORTED` | Caller cancelled the request | Usually do not show an error to the visitor. |
| `INVALID_RESPONSE` | JSON or payload did not match the contract | Show a generic error; investigate API contract/monitoring. |

## Dependency updates

Use `npm install` only when adding, removing, or intentionally updating dependencies:

1. Update `package.json` with npm.
2. Review and commit the corresponding `package-lock.json` change in the same PR.
3. Run `npm ci`, tests, typecheck, lint, and build.
4. Explain the dependency change and compatibility implications in the PR description.

Do not manually edit the lockfile. Do not delete it to resolve installation problems. If `npm ci` reports that the manifest and lockfile are out of sync, regenerate the lockfile with the intended npm version and review the diff.

## Git branch and pull request workflow

Do not commit directly to `main`. Start each change from an updated main branch:

```bash
git switch main
git pull origin main
git switch -c feature/NNN-short-description
```

After implementation, update the root README and relevant module documentation. Then verify and inspect the complete diff:

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
npm run format:check
git status
git diff --check
git diff
```

Commit and push the feature branch:

```bash
git add .
git commit -m "feat: describe the change"
git push -u origin feature/NNN-short-description
```

Open a pull request from the feature branch into `main`. The PR description should include:

- What changed and why.
- Architecture or implementation decisions.
- Test commands and results.
- Environment/configuration changes.
- Screenshots for visual changes.
- Known limitations and follow-up work.

Wait for GitHub Actions to pass. Review the PR diff and CI results before merging. Delete the feature branch after merge if desired.

### GitHub authentication troubleshooting

If Git pushes with the wrong GitHub identity:

```bash
gh auth status
gh auth switch --user rajeshdailytech
gh auth setup-git
```

Then retry `git push`.

## GitHub Actions

The workflow at `.github/workflows/ci.yml` runs for pull requests targeting `main` and pushes to `main`. It:

1. Checks out the repository.
2. Sets up Node.js 22 and enables npm caching.
3. Runs `npm ci` using the committed lockfile.
4. Runs TypeScript typechecking.
5. Runs ESLint.
6. Runs unit tests.
7. Creates a production Vite build.

The npm cache is keyed by the lockfile. Updating dependencies therefore refreshes the cache automatically.

## Troubleshooting

### `npm ci` reports a lockfile mismatch

Run `npm install` after confirming the intended dependency changes, inspect both `package.json` and `package-lock.json`, then commit them together. Do not bypass the mismatch with `npm install` in CI.

### GitHub Actions reports that no lockfile exists

Confirm `package-lock.json` is at the repository root and is committed to the pull request branch. Check that it is not excluded by `.gitignore`.

### Tests fail with an unsupported Node option

Use Node.js 22.6 or newer. The tests use `--experimental-strip-types` to run TypeScript source without introducing a test transpiler dependency.

### Typecheck, lint, or build fails

Reproduce the failing command locally using Node.js 22. Fix the underlying issue and rerun the complete verification sequence before pushing.

### API timeout tests are cancelled in Node.js

When testing an injected fetch implementation that waits only for an `AbortSignal`, keep a referenced timer alive until the timeout assertion completes. Node's `AbortSignal.timeout()` timer does not itself keep the event loop alive, unlike a real network request. Clear the keep-alive timer in a `finally` block so the test remains deterministic and does not leak timers.

### TypeScript reports that `import.meta.env` does not exist

Ensure `src/vite-env.d.ts` exists and contains:

```typescript
/// <reference types="vite/client" />
```

This declaration loads Vite's client-side TypeScript definitions, including `ImportMetaEnv` and `import.meta.env`. Ensure the application TypeScript configuration includes the `src` directory. Run `npm run typecheck` and `npm run build` after restoring it.

### npm reports a deprecated package

A deprecation warning is not automatically an install failure or a security vulnerability. Identify which direct or transitive dependency introduces it, check the package's supported versions and compatibility, and handle upgrades in a separate reviewed change.

## Pull request checklist

- [ ] Changes are on a feature or fix branch, not committed directly to `main`.
- [ ] `package.json` and `package-lock.json` are both updated when dependencies change.
- [ ] Tests, typecheck, lint, and production build pass locally.
- [ ] Root README and relevant module documentation are updated.
- [ ] No `.env` file, credentials, or generated `node_modules/` content is committed.
- [ ] GitHub Actions passes for the pull request.
- [ ] PR diff has been reviewed before merge.
