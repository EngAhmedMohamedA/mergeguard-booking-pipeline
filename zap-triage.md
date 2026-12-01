# ZAP triage

## Scan record

- Date: 2026-12-01
- Mode: ZAP baseline (passive)
- Target: `http://host.docker.internal:3001`, mapped to the local booking app on port 3001
- Result: exit code 2; 0 FAIL alerts, 8 WARN alerts, 1 ignored rule
- Evidence: response headers were read with `curl.exe -I`; the suspicious comment was confirmed in the served `app.js` source.

| Rule ID | Alert | Reproduced evidence | Decision | Reason |
|---|---|---|---|---|
| 10021 | X-Content-Type-Options Header Missing | `curl.exe -I http://localhost:3001/` returned `X-Content-Type-Options: nosniff`; ZAP reported PASS. | FAIL on regression | This header is present. Keeping the rule at FAIL makes a future missing-header regression block CI. |
| 10037 | Server Leaks Information via X-Powered-By | The same response headers include `X-Powered-By: Express`. | WARN | Confirmed framework disclosure; retained as a tracked hardening issue (BOOK-101). |
| 10038 | Content Security Policy Header Not Set | The app's `/` response has no `Content-Security-Policy` header. | WARN | Confirmed; retained as a tracked hardening issue (BOOK-102). |
| 10020 | Missing Anti-clickjacking Header | The app's `/` response has no `X-Frame-Options` header or CSP `frame-ancestors` directive. | WARN | Confirmed; retained as a tracked hardening issue (BOOK-103). |
| 10027 | Information Disclosure - Suspicious Comments | The served `app.js` contains only the UI hint `// Select a free slot, then press Book`. | IGNORE | False positive: this comment contains no secret, internal path, or sensitive implementation detail. Recheck if that comment changes. |

## Other observations from the local scan

These rules use the ZAP default action (WARN); none is configured as IGNORE. The response evidence below was checked against the app and scan report.

| Rule ID | Observation | Decision |
|---|---|---|
| 10055 | CSP directive warning appeared on Express 404 responses for `/robots.txt` and `/sitemap.xml`; the body is the framework's not-found response. | Leave at default WARN; review if those routes are added. |
| 10049 | Informational non-storable-content notice; the app deliberately sends `Cache-Control: no-store` on responses. | Keep no-store for booking data; not a blocking security regression. |
| 10063 | Permissions Policy header is absent. | Leave at default WARN; consider a policy if browser features are introduced. |
| 90004 | COEP, COOP, and CORP headers are absent. | Leave at default WARN; determine cross-origin requirements before setting these policies. |
| 10109 | Informational notice that the page appears to be a modern web application. | No action required. |

## CI interpretation

The workflow accepts ZAP exit code 0 (no warnings) and 2 (warnings only). Exit code 1, 3, and unexpected codes fail the job. A scan error is never treated as a pass. CI uploads its HTML and JSON reports as run artifacts; do not commit or publish those reports.
