# SSG GearHub — Remaining Submission Requirements

This checklist separates missing evidence and follow-up work from features already represented in source. It is based on repository inspection on December 10, 2026. It does not represent instructor approval. Compare it with the instructor’s exact rubric before finalizing the submission.

## Priority 0 — Resolve before claiming completion

- [ ] Obtain and review the instructor’s exact rubric and SIA checklist; fill the corresponding Section 2 and Section 6 evidence in the final report.
- [ ] Decide whether QR handover is required for the submitted product. If required, implement and integrate Student issue/refresh and Admin/SSGStaff scan, verify, and explicit confirmation UI. The QR API currently has no frontend caller.
- [ ] Run the approved build and test plan on the final source revision, including role/ownership checks, borrowing approval and stock, manual release/return, QR issue/refresh/expiry/replay/concurrency, and failure paths. Record actual results; do not infer results from source.
- [ ] Reconcile the actual target database migration history and schema with the checked-in migration and model snapshot. Preserve a verified backup and document who verified the database and when.
- [ ] Review all current modified, deleted, and untracked files with the project team. The repository has substantial uncommitted work, including application changes and migration source. Confirm every file intended for submission is included and every unrelated artifact is intentionally retained or excluded; do not discard work without owner approval.

## Priority 1 — Complete project evidence

- [ ] Create and validate an ERD against the intended database, including keys, nullability, indexes, rowversion fields, and delete behavior.
- [ ] Add actual UI screenshots captured from the final build with synthetic data and no visible credentials or personal information.
- [ ] Conduct required usability tests. Attach the real protocol, participant/recruitment description, anonymized observations, results, and resulting changes. If no study is required or feasible, state that transparently.
- [ ] Confirm the operational problem statement and requirements with SSG stakeholders or label them as project assumptions.
- [ ] Complete and document a test-data plan using isolated synthetic accounts and requests. Do not use real Student data in screenshots or demonstrations.
- [ ] Confirm whether an initial Admin account is provisioned outside this repository and document the approved setup path without publishing credentials.

## Priority 2 — Improve reproducibility and delivery

- [ ] Update the frontend README to match current behavior: preview mode requires the development flag, Staff access exists, QR frontend is absent, and listed form fields may be preview-only.
- [ ] Add a project-wide root README with prerequisites, safe configuration instructions, role/workflow overview, migration status procedure, and development run steps. Keep all secrets out of tracked files.
- [ ] Configure production API origin/reverse proxy, CORS, HTTPS, SQL Server access, JWT signing key, logging, and backup/recovery procedures. No production deployment configuration was found in this audit.
- [ ] Capture deployment evidence or explicitly scope the submission as a local development demonstration.
- [ ] Verify that all external sources actually used appear in APA 7 format and match in-text citations. Do not include sources that were not consulted.

## Evidence status from repository review

| Deliverable | Current evidence | Remaining work |
|---|---|---|
| Eight-section documentation | `Documentation/Final-Project-Documentation.md` | Instructor review, attach missing evidence, validate final claims. |
| Separate remaining-items list | This checklist | Track completion and rubric mapping. |
| ERD/SQL schema | EF Core models, snapshot, and migrations | Produce an ERD export; no standalone SQL schema script was found. |
| Architecture/process diagrams | Mermaid diagrams included in final documentation | Export/format as required by instructor. |
| Screenshots | Logo and equipment image assets only | Capture real final UI screens with synthetic data. |
| Usability testing | No results found | Conduct if required; do not invent results. |
| QR workflow | Backend endpoints/service/model/migration | Complete frontend flow and validate end to end if in scope. |
| Automated test suite | No dedicated unit/integration test project was found; a concurrency harness is present for a separate isolated database. | Add/run appropriate tests and report actual outcomes; harness presence is not proof of passing tests. |
| Deployment | Development launch settings and Vite proxy | Production configuration/deployment not established. |
| Instructor SIA checklist | Not found in repository or supplied draft | Obtain instructor criteria and complete it exactly. |

