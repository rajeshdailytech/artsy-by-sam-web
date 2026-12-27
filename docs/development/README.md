# Development and CI Guide

## Purpose

This guide describes the repeatable local workflow and the automated checks used for the Artsy By Sam frontend. The repository commits `package-lock.json` so developers, CI, and deployment environments install a consistent dependency tree.

## Requirements

- Node.js 22 or newer
- npm 10 or newer

## First-time setup

From the repository root:

```bash
cp .env.example .env
npm ci
```

Set only browser-safe values in `.env`:

- `VITE_API_BASE_URL`: public Spring Boot API base URL.
- `VITE_SITE_URL`: canonical website origin.

Never put backend credentials, Google Apps Script URLs, private keys, or admin secrets in `VITE_*` variables. These values are embedded in client-side assets.

## Daily development

Start the Vite development server:

```bash
npm run dev
```

Before opening a pull request, run:

```bash
npm ci
npm run typecheck
npm run lint
npm run build
```

All commands must pass. Review the generated `dist/` output only as a build artifact; do not commit it unless repository policy explicitly changes.

## Dependency updates

Use `npm install` only when adding, removing, or intentionally updating dependencies:

1. Update `package.json` with npm.
2. Review and commit the corresponding `package-lock.json` change in the same PR.
3. Run `npm ci`, typecheck, lint, and build.
4. Explain the dependency change and any compatibility implications in the PR description.

Do not manually edit the lockfile. Do not delete it to resolve installation problems. If `npm ci` reports that the manifest and lockfile are out of sync, regenerate the lockfile with the intended npm version and review the diff.

## GitHub Actions

The workflow at `.github/workflows/ci.yml` runs for pull requests targeting `main` and pushes to `main`. It:

1. Checks out the repository.
2. Sets up Node.js 22 and enables npm caching.
3. Runs `npm ci` using the committed lockfile.
4. Runs TypeScript typechecking.
5. Runs ESLint.
6. Creates a production Vite build.

The npm cache is keyed by the lockfile. Updating dependencies therefore refreshes the cache automatically.

## Troubleshooting

### `npm ci` reports a lockfile mismatch

Run `npm install` after confirming the intended dependency changes, inspect both `package.json` and `package-lock.json`, then commit them together. Do not bypass the mismatch with `npm install` in CI.

### GitHub Actions reports that no lockfile exists

Confirm `package-lock.json` is at the repository root and is committed to the pull request branch. Check that it is not excluded by `.gitignore`.

### Typecheck, lint, or build fails

Reproduce the failing command locally using Node.js 22. Fix the underlying issue and rerun the complete verification sequence before pushing.

### npm reports a deprecated package

A deprecation warning is not automatically an install failure or a security vulnerability. Identify which direct or transitive dependency introduces it, check the package's supported versions and compatibility, and handle upgrades in a separate reviewed change.

## Pull request checklist

- [ ] Changes are on a feature or fix branch, not committed directly to `main`.
- [ ] `package.json` and `package-lock.json` are both updated when dependencies change.
- [ ] Typecheck, lint, and production build pass locally.
- [ ] Relevant documentation is updated.
- [ ] No `.env` file, credentials, or generated `node_modules/` content is committed.
- [ ] GitHub Actions passes for the pull request.
