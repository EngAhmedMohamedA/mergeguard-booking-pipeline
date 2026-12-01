# Pipeline evidence

## Local verification (2026-12-01)

These checks ran against the supplied booking app locally, using port 3001 because port 3000 was already occupied. They do not count as GitHub Actions evidence.

- API: 5 passed, 1 skipped. The token-protected case was skipped because no local `DEMO_TOKEN` was configured.
- UI: 2 passed.
- k6: 2 VUs for 30 seconds; 120/120 checks passed, failed request rate 0%, p(95) 7.39 ms; all three thresholds passed.
- ZAP baseline: exit code 2, 0 FAIL alerts, 8 WARN alerts, 1 ignored rule; triage is in `zap-triage.md`.
- `npm audit --audit-level=high`: exit code 0, no vulnerabilities reported.

Complete the GitHub-specific sections below after running the workflow in your own repository. Record only the links and log text you observed.

## Planted-failure pull request

- Pull request:
- Red workflow run:
- Blocked merge screenshot: `docs/images/merge-blocked.png`

### Five-question diagnosis

1. Which job and step stopped? Include the preceding readiness result.
2. What is the relevant error text and exit code?
3. Which change caused the failure compared with the prior run?
4. Does it reproduce consistently, or does the evidence point to an environment issue?
5. What do the job log and measured values show?

Classification: test defect, product defect, environment problem, or needs investigation. Explain the classification using the evidence above.

## Fix and rerun

- Fix commit:
- Green pull request run:
- Green run on `main` after merge:
- Published Playwright report:
- Confirm the `quality-gate` log printed all five job results.
- Confirm the merge was blocked before the fix and enabled after the green rerun.

## Repository settings

- Branch protection screenshot: `docs/images/branch-protection-main.png`
- Confirm the rule requires a pull request, the `quality-gate` check, an up-to-date branch, and prevents bypassing.
