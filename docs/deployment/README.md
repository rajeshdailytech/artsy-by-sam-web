# Deployment Guide — Vercel

This guide is written for a developer who has never deployed this repository before. It deploys only the React frontend. The Spring Boot API remains a separate Render service.

## 1. Understand what will be deployed

| Component | Hosting | Responsibility |
| --- | --- | --- |
| React + Vite frontend | Vercel | Public website and browser UI |
| Spring Boot REST API | Render | API, validation, and Google integration boundary |
| Google Apps Script | Google | Drive/Sheets integration used by the backend |

The frontend must call the Spring Boot API over HTTPS. Do not configure the browser to call Apps Script or Google Drive directly.

## 2. Prepare the GitHub repository

1. Confirm the code is pushed to `main` (or merge the approved setup PR first).
2. Open the repository: https://github.com/rajeshdailytech/artsy-by-sam-web
3. Confirm the latest commit has passing GitHub Actions checks.
4. Make sure `.env`, local credentials, and secrets are not committed. The repository's `.env.example` contains sample public configuration only.

## 3. Create or sign in to Vercel

1. Visit https://vercel.com/.
2. Sign in or create an account.
3. Choose **Add New… → Project**.
4. Under **Import Git Repository**, connect GitHub if prompted.
5. Authorize Vercel to access the Artsy By Sam repository.
6. Find `rajeshdailytech/artsy-by-sam-web` and select **Import**.

If the repository is not listed, check the GitHub App installation permissions and grant Vercel access to this repository.

## 4. Configure the project before deployment

On the **Configure Project** screen, set:

| Vercel setting | Value |
| --- | --- |
| Project Name | `artsy-by-sam-web` (or your preferred project name) |
| Framework Preset | Vite |
| Root Directory | `./` (repository root) |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |
| Node.js Version | 22.x |

If Vercel offers a Node.js version setting in Project Settings, select Node.js 22.x there as well. Keep the local and CI Node major versions aligned.

## 5. Add environment variables

In the Configure Project screen, expand **Environment Variables** and add:

| Name | Example value | Environments |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `https://artsy-by-sam-api.onrender.com` | Production, Preview, Development |
| `VITE_SITE_URL` | Your actual production origin, e.g. `https://your-project.vercel.app` | Production |

Use the real Vercel production domain for `VITE_SITE_URL` after the first deployment. For Preview deployments, set an appropriate preview value only if the application needs it.

Important:
- Values prefixed with `VITE_` are embedded in the browser JavaScript and are public.
- Never add API tokens, passwords, Google service-account credentials, Apps Script secrets, or other private values to these variables.
- Do not add `GOOGLE_SCRIPT_URL` to the frontend project. It belongs only in the backend Render service.
- If you change an environment variable after deployment, trigger a new deployment; an existing build does not automatically pick up the new value.

## 6. Deploy

1. Click **Deploy**.
2. Wait for the install and build logs to finish.
3. If the build fails, open the failed deployment's **Build Logs**, fix the reported issue in a GitHub branch, and push a PR. Do not patch production output manually.
4. When deployment succeeds, open the generated `*.vercel.app` URL.

## 7. Verify the deployment

Complete these checks:

- [ ] The homepage loads over HTTPS.
- [ ] Browser developer console has no uncaught application errors.
- [ ] Directly opening a nested route and refreshing it works (SPA fallback).
- [ ] The API base URL is the expected Render URL.
- [ ] API-backed pages can reach the backend.
- [ ] No private credentials appear in page source, browser network requests, or built assets.
- [ ] GitHub Actions checks pass for the deployed commit.

The backend health endpoint can be checked independently at:

`https://artsy-by-sam-api.onrender.com/api/health`

A healthy backend does not by itself prove that CORS is configured correctly. Test a request from the actual deployed frontend origin in the browser.

## 8. Configure backend CORS on Render

The backend must allow the exact frontend origin, for example `https://your-project.vercel.app` and later the custom domain.

1. Open the backend service in Render.
2. Review the Spring Boot CORS configuration.
3. Add the production frontend origin and only the preview origins that are genuinely needed.
4. Avoid unrestricted wildcard origins, especially when credentials are enabled.
5. Redeploy the backend if its configuration is changed.
6. Return to the Vercel site and test API calls again.

CORS is enforced by browsers; it is not a substitute for backend authentication or authorization.

## 9. Add a custom domain (optional)

1. In Vercel, open the project.
2. Go to **Settings → Domains**.
3. Enter the domain you own and follow the DNS records Vercel displays.
4. Add or update the records at your domain registrar/DNS provider exactly as instructed by Vercel.
5. Wait for Vercel to verify the domain and provision HTTPS.
6. Set `VITE_SITE_URL` to the canonical HTTPS domain and redeploy.
7. Add the same origin to the backend CORS allowlist.

Do not guess DNS record values; use the values shown in the Vercel dashboard for your project.

## 10. Automatic deployments

When the Git repository is connected:

- Pushes to the configured production branch (normally `main`) create Production deployments.
- Pull requests and non-production branches create Preview deployments.
- A Preview URL lets reviewers validate a change before merging.

Check **Project → Settings → Git** to confirm the production branch. Protect `main` with pull-request reviews and passing CI checks.

## 11. Rollback

1. Open the Vercel project.
2. Go to **Deployments**.
3. Find the last known-good Production deployment.
4. Use the deployment's action menu to promote/rollback to that deployment (the exact label may vary).
5. Verify the website and API integration after rollback.

A frontend rollback does not roll back the independently deployed backend. Coordinate backend changes separately.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Build says command not found | Confirm Root Directory, Node 22.x, and install logs. |
| Build cannot resolve packages | Check `package.json` and committed lockfile; run `npm install` locally and commit lockfile updates. |
| API URL is undefined | Add `VITE_API_BASE_URL` in Vercel and redeploy. |
| Browser reports CORS error | Add the exact deployed origin to backend CORS configuration and redeploy the API. |
| API returns 5xx | Check Render service logs and backend environment variables; do not put backend secrets in Vercel. |
| Refreshing a nested route returns 404 | Confirm the Vercel SPA rewrite configuration is present and deployed. |
| New env value is not reflected | Redeploy; Vite variables are build-time values. |

## Release checklist

- [ ] Pull request reviewed and merged.
- [ ] GitHub Actions passes on the release commit.
- [ ] Vercel environment variables are correct for the target environment.
- [ ] Production backend health is healthy.
- [ ] Backend CORS permits the exact production origin.
- [ ] Homepage and nested routes load and refresh.
- [ ] Media URLs are public/browser-safe and do not expose credentials.
- [ ] Contact submission protections are verified before enabling the form.
- [ ] Accessibility, performance, and error states are checked.
- [ ] Last known-good deployment is identified for rollback.
