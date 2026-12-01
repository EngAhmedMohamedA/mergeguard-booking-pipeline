# Pipeline evidence

## Local verification (2026-12-01)

These checks ran against the supplied booking app locally, using port 3001 because port 3000 was already occupied. They do not count as GitHub Actions evidence.

- API: 5 passed, 1 skipped. The token-protected case was skipped because no local `DEMO_TOKEN` was configured.
- UI: 2 passed.
- k6: 2 VUs for 30 seconds; 120/120 checks passed, failed request rate 0%, p(95) 7.39 ms; all three thresholds passed.
- ZAP baseline: exit code 2, 0 FAIL alerts, 8 WARN alerts, 1 ignored rule; triage is in `zap-triage.md`.
- `npm audit --audit-level=high`: exit code 0, no vulnerabilities reported.

## GitHub repository and pipeline

- Repository: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline
- Final workflow run on `main` after the fix: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/actions/runs/46655032325 (success; all five gates, `quality-gate`, and Pages publish completed).
- Published Playwright UI report: https://engahmedmohameda.github.io/mergeguard-booking-pipeline/
- Branch protection for `main` requires a pull request, `quality-gate`, an up-to-date branch, and disallows bypassing. Approvals are off for this single-maintainer demonstration.
- Branch rule screenshot: `docs/images/branch-protection-main.jpg`.

## Planted-failure pull request

- Pull request: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/pull/1
- Red workflow run: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/actions/runs/46652993485
- Failing k6 job: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/actions/runs/46652993485/job/142661856836
- Failing quality-gate job: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/actions/runs/46652993485/job/142665351373
- Blocked merge screenshot: `docs/images/merge-blocked.jpg` (shows red `perf-smoke`, required red `quality-gate`, and the disabled merge button).

### Five-question diagnosis

1. **Which job and step stopped?** The `perf-smoke` job failed in **Run the k6 smoke test**. The preceding readiness step succeeded; the application answered at `/api/slots`.
2. **What was the error and exit code?** k6 reported `thresholds on metrics 'http_req_duration' have been crossed`; the process exited with code 99.
3. **Which change caused it?** Commit `3308f87` deliberately changed the p(95) limit from `500 ms` to `1 ms` for the demonstration.
4. **Does the evidence indicate an environment problem?** This is one planned failure run, so no repeated-run claim is made. The app readiness check passed, k6 completed its full 30-second run with 60 iterations, and its threshold error identifies the cause; the evidence does not point to a startup or environment failure.
5. **What did the measurements show?** The run used 2 VUs for 30 seconds. Both checks passed for all requests, but the `http_req_duration` threshold failed. The exact p(95) value was not printed in the job log, so it is not inferred here.

**Classification: test defect, deliberately planted.** The temporary 1 ms limit was the failure cause, not an observed defect in the booking app. `quality-gate` logged all five job results (`api-tests`, `ui-tests`, `perf-smoke`, `security-zap`, and `dependency-audit`) and exited 1 because `perf-smoke` failed. GitHub showed the required gate red and kept the merge button disabled.

## Fix and rerun

- Fix commit: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/commit/dab21e004e8f159f41aacd533f30151ea83d3bd8 (restores p(95) `<500 ms`).
- Green pull-request run: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/actions/runs/46654681706 (all five gates and `quality-gate` passed).
- Green run on `main` after merge: https://github.com/EngAhmedMohamedA/mergeguard-booking-pipeline/actions/runs/46655032325 (all five gates, `quality-gate`, and `publish-report` passed).
- The `quality-gate` log on the red run printed every result and failed only because `perf-smoke` failed; the green rerun restored the 500 ms threshold. PR #1 and its red/green run history remain available.
