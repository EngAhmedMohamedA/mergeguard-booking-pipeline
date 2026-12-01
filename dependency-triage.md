# Dependency triage

## Gate

The `dependency-audit` job runs `npm audit --audit-level=high`. High and critical advisories fail the gate. The audit includes devDependencies because they run on the CI runner.

## Findings

Local baseline on 2026-12-01: `npm audit --audit-level=high` exited 0 and reported 0 vulnerabilities. No advisory required a fix in this run. Confirm the same result in the `dependency-audit` job and link its artifact below.

Record each finding you investigate, including the advisory, dependency path, chosen fix or reason for tracking, and evidence from the rerun. Do not record an issue as fixed without a clean audit and test rerun.

| Finding | Advisory | Dependency path | Fix or decision | Rerun evidence |
|---|---|---|---|---|

## CI artifact

After the first workflow run, record the link to the `npm-audit-output` artifact and the audit result here.
