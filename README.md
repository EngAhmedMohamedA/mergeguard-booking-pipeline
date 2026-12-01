# MergeGuard Booking Pipeline

A GitHub Actions pipeline for the supplied booking app. It runs API and UI tests, a k6 smoke test, a passive OWASP ZAP baseline scan, and `npm audit` on pull requests to `main`. The `quality-gate` job blocks a merge unless every gate succeeds.

## Pipeline

Five independent checks run in parallel: `api-tests`, `ui-tests`, `perf-smoke`, `security-zap`, and `dependency-audit`. `quality-gate` always runs after them, prints every result, and fails if any result is not `success`. The `publish-report` job publishes only the Playwright UI report to GitHub Pages after a successful push to `main`.

The workflow is `.github/workflows/continuous-testing.yml`. Workflow permissions are read-only; only the Pages job receives `pages: write` and `id-token: write`. Every job has a timeout. GitHub Actions are pinned to major-version tags.

## Gate decisions

| Gate | Check | Limit and evidence |
|---|---|---|
| API | Playwright API project | Exercises the supplied booking endpoints and expected status codes. |
| UI | Playwright Chromium smoke project | Checks the booking page and a basic booking flow. |
| Performance | k6, 2 virtual users for 30 seconds | `http_req_failed rate<0.01`, `http_req_duration p(95)<500`, `checks rate>0.99`; values come from the project requirements. A runner smoke test is not a production capacity test. |
| Security | Passive ZAP baseline scan | Only scans the booking app started on the GitHub runner. Exit codes 0 and 2 pass; 1, 3, and unexpected codes fail. See `baseline.conf` and `zap-triage.md`. A passive scan is not proof of security. |
| Dependencies | `npm audit --audit-level=high` | Includes devDependencies because they execute on the CI runner. High and critical findings fail. See `dependency-triage.md`. |

Reports from the workflow are artifacts with 14-day retention. Only the UI Playwright report is eligible for Pages. Never publish ZAP or audit reports. No scan or load test targets an external host.

## Run locally (Windows PowerShell)

Requires Git, Node.js 20.12 or newer, npm, and Docker Desktop for the k6 and ZAP checks.

```powershell
npm ci
npx playwright install chromium
npx playwright test --project=api
npx playwright test --project=ui
npm audit --audit-level=high
```

Playwright starts the app for API and UI tests using `playwright.config.ts`. The token-protected API test is skipped when `DEMO_TOKEN` is unset. To exercise it locally, create a git-ignored `.env` file with a throwaway value such as `DEMO_TOKEN=local-dummy-value`; never use a real credential or commit the file.

To run the performance and security checks, start the app with `npm run start` in a second PowerShell window and leave it running. Then run these commands from the repository folder:

```powershell
Get-Content perf/smoke.js | docker run --rm -i --add-host=host.docker.internal:host-gateway -e BASE_URL=http://host.docker.internal:3000 grafana/k6 run -
docker run --rm --add-host=host.docker.internal:host-gateway -v "${PWD}:/zap/wrk:rw" ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:3000 -c baseline.conf -r zap-report.html -J zap-report.json
```

Both commands target only the local booking app. Keep generated reports out of version control.

## GitHub repository settings

Create a public repository for this project. Enable Actions with read access to contents and packages, and set Pages to use GitHub Actions. Add a branch protection rule for `main` that requires a pull request, the `quality-gate` status check, an up-to-date branch, and disallows bypassing. Required approvals are off for an individual project; a team should require review.

## Evidence

- Repository: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline
- Planted-failure PR #1, its blocked merge, and the green rerun: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/pull/1.
- Red run: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/actions/runs/46652993485. Green run on `main`: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/actions/runs/46655032325.
- Screenshots of the blocked merge and the `main` branch rule: `docs/images/merge-blocked.jpg` and `docs/images/branch-protection-main.jpg`.
- Published Playwright report: https://engahmedmohameda.github.io/mergeguard-booking-pipeline/
- Final evidence, including the five-question failure diagnosis, is in `docs/pipeline-evidence.md`.

## Local verification

On 2026-12-01, the supplied project was checked locally. Results are recorded in `docs/pipeline-evidence.md` and `zap-triage.md`. These local results do not replace the required GitHub Actions runs or screenshots.

Do not describe a run as successful until its GitHub log confirms it. Do not add secrets, `.env` files, credentials, or downloaded reports to this repository.

