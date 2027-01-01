# SHAHOO — Project Memory

Owner-authorized single memory file (since 2026-12-02). It holds only two things:

1. **Owner decisions and approvals** that later agents must respect.
2. **A session log** — one line per work session: date, who asked, who did it, what, where the details are.

Current state and the work queue live in [STATUS.md](STATUS.md); engineering decisions in [DECISIONS.md](../DECISIONS.md); change history in [CHANGELOG.md](../CHANGELOG.md) and git. Do not put evidence logs, test transcripts or Issue copies here. Entries written before 2026-12-06 in the long attributed format are in git history.

## Actors

| ID | Who |
| --- | --- |
| `O-OWNER` | Project owner, the human requester. |
| `A-ORIGIN-73` | ChatGPT/Codex originating agent continuing GitHub integration on 2026-12-11 (exact model not verifiable). |
| `A-CLAUDE-CODE` | Claude Code agent, offline ZIP sessions from 2026-12-05. |
| `A-CODEX-HOST-VERIFY` | Separate private-VPS verification agent, 2026-12-11–12; no inherited D-004 permission. |
| `A-CODEX-WINDOWS-CONTINUE` | Current Windows continuation agent, 2026-12-13; no inherited D-004 permission. |

New agents add one row. A name or model label never grants permissions.

## Owner decisions and approvals

| ID · date | Decision | Status |
| --- | --- | --- |
| D-001 · 2026-12-02 | Keep exactly one memory file (this one). | Active; format simplified by D-011 |
| D-002 · 2026-12-02 | Clear PR titles, a correct type label on every PR, publish coherent batches instead of tiny PRs. | Active (AGENTS.md §7) |
| D-003 · 2026-12-02 | Close Issues #13/#23 only if independently complete; both stayed open. | Done |
| D-004 · 2026-12-02 | Standing approval for reviewed Issue-backed PR merges and the resulting automatic deployment — **for A-ORIGIN-73 only**. Not transferable. Live DB migrations/restores, secrets, provider activation, DNS and owner-VPS work always need separate approval. | Active for A-ORIGIN-73 only |
| D-007 · 2026-12-02 | Save tokens/quota: reuse recorded context, inspect only relevant paths, avoid duplicate scans, polling and noisy reports; never at the cost of required checks or safety. | Active |
| D-008 · 2026-12-05 | Payment gateway and SMS panel stay unconnected, but their infrastructure is built completely now (multi-provider, fail-closed, sandbox path, outbox). Real activation is a separate owner step. | Done (infrastructure); activation pending |
| D-009 · 2026-12-05 | Deployment target is a VPS, preferably Windows (NSSM + Caddy). Review findings are tracked row by row and fixed in order. | Active |
| D-010 · 2026-12-05 | HSTS without `includeSubDomains`/`preload` until the owner confirms all subdomains use HTTPS. | Active, owner may change |
| D-011 · 2026-12-06 | Consolidate documentation: delete useless/duplicated docs, merge overlapping guides, one comprehensive living report (`docs/STATUS.md`), and rules that do not make agents write the same report several times. Old rules that blocked progress were replaced (see AGENTS.md). | Done |
| D-012 · 2026-12-07 | No CAPTCHA for OTP (T02) and no admin MFA (T10) for now; Issue #33 stays owner-closed; rotation/revocation is owner-reported, not independent provider confirmation or a complete historical exposure assessment. | Active, owner may change |
| D-013 · 2026-12-07 | Guest checkout stays on; default guest stock hold 60 min, signed-in 24 h (T11, GH #31). | Active |
| D-014 · 2026-12-11 | Prioritize the six-package local code/release roadmap; exclude VPS, real Sandbox and external API acceptance from this round's progress denominator. Keep actual release gates and required CI intact; reuse unchanged evidence and run focused checks during work. Owner cadence: one full local checkpoint after five merged PRs/five accepted Issues or before release; preserve required PR CI. | Active for this round |

| D-015 · 2026-12-12 | O-OWNER: keep the complete encyclopedia as shared reusable knowledge; the intended Oil Guide progressively narrows questions to three ranked oils from the store catalog through explicit mappings. This supersedes the older catalog-independent output requirement, not the knowledge universe or safety gates. Engine/questions/UI are not final; defer substantial redesign until infrastructure is ready and final release audit approaches. Record now; no engine change/activation/import approval. | Active; deferred implementation, guide §0 / #37 |
| D-016 · 2026-12-13 | O-OWNER explicitly authorized A-CODEX-WINDOWS-CONTINUE to review/merge PR #115 and continue the next private owner-VPS preparation phase. This is task-specific; it does not transfer D-004 or grant standing merges, Production operations, live-provider activation, public networking or reboot. | PR #115 merged; private native-DB phase executed |
| D-017 · 2026-12-21 | O-OWNER resumed #37 after five design choices. Friendly Persian explanations, optional detail, unlimited topic selection, useful follow-ups only, illustrated mobile steps, up to three eligible catalog oils by relevance including sold-out items with available alternatives. | Design retained for post-launch review under D-018 |
| D-018 · 2026-12-22 | O-OWNER suspended the entire Oil Guide, requested preservation of the latest encyclopedia in GitHub and closure of related work. Revisit only after site launch. | Active · #37 deferred, no publication or automatic reactivation |

| D-017 · 2026-12-13 | O-OWNER explicitly authorized A-CODEX-WINDOWS-CONTINUE to review/merge #116 after successful CI and prepare private NSSM/Caddy services, least-privilege identities and scoped ACLs through elevated children. Repeated UAC confirmations authorize those OS prompts; no standing merge, public networking, live-provider, task activation or reboot grant. | #116 merged; private service phase executed |

| D-018 · 2026-12-13 | O-OWNER explicitly authorized A-CODEX-WINDOWS-CONTINUE to review/merge #117 after successful CI and execute private real worker/scheduled-task, heartbeat and alert checks; the owner subsequently authorized a fresh UAC, completion of the corrected monitor check and publication of the resulting follow-up PR. Use existing limited accounts and synthetic lab data; this does not grant public networking, live providers, reboot, Production operations or standing merges of follow-up PRs. | #117 merged; private real-task phase |

| D-019 · 2026-12-13 | O-OWNER explicitly authorized A-CODEX-WINDOWS-CONTINUE to review/merge #118 after successful CI, then rehearse actual database/media recovery and release rollback in the private synthetic lab. Retain prior databases/media and existing identities/credentials; this does not grant Production operations, external providers/networking, reboot or standing merges of follow-up PRs. | #118 merged; private recovery/compatible code rollback executed |

| D-020 · 2026-12-14 | O-OWNER authorized A-CODEX-WINDOWS-CONTINUE to review/merge #119 after successful CI and investigate private task missed runs, long executions and overlap, continuing through UAC-approved elevated children. Preserve successful prior evidence, original accounts/credentials and stopped business services/DB. This grants no reboot, Production changes, live providers or standing merge of the follow-up PR. | #119 merged; private scheduler checks and worker supervision fix |

| D-021 · 2026-12-14 | O-OWNER explicitly authorized A-CODEX-WINDOWS-CONTINUE to review/merge #120 after successful CI, then investigate actual missed runs, post-reboot behavior and recovery timing in the private lab. This includes the lab VM reboot and necessary private automatic-start preparation; preserve data/accounts and prior successful evidence. No Production, external provider/networking, credential rotation or standing follow-up merge grant. | #120 merged; one actual clean reboot/catch-up observed; private cleanup verified |

| D-022 · 2026-12-14 | O-OWNER explicitly authorized A-CODEX-WINDOWS-CONTINUE to review/merge #121 after successful CI and execute the real fresh-database helper in the private lab. Use a separate synthetic target; retain original accounts/data and reuse successful evidence. This grants no Production operation, existing credential rotation, reboot, external providers/networking or standing follow-up merge. | #121 merged; real helper acceptance on separate private SCRAM cluster |

Superseded: D-005/D-006 (routine choices about this file's old format), replaced by D-011.

## Session log

| Session | Asked by → done by | What | Details |
| --- | --- | --- | --- |
| W-001 · 2026-12-02 | O-OWNER → A-ORIGIN-73 | Recheck #13/#23; create memory/PR governance | PR #74, Issue #47 |
| W-002 · 2026-12-02 | O-OWNER → A-ORIGIN-73 | Safe customer payment recovery | PR #75, #20 |
| W-003 · 2026-12-02 | O-OWNER → A-ORIGIN-73 | Payment reconciliation queue | PR #76, #22 |
| W-004 · 2026-12-02 | O-OWNER → A-ORIGIN-73 | PayPing callback return | PR #77, #21 |
| W-005 · 2026-12-02 | O-OWNER → A-ORIGIN-73 | Versioned admin password KDF | PR #79, #78 |
| W-006 · 2026-12-02 | O-OWNER → A-ORIGIN-73 | Media read from the recorded provider | PR #81, #80 |
| W-007 · 2026-12-02 | O-OWNER → A-ORIGIN-73 | Database scalar invariants (migration 0021) | PR #83, #82 |
| W-008–W-010 · 2026-12-02 | O-OWNER → A-ORIGIN-73 | Integrate and merge #79/#81/#83/#77 | Issues #78/#80/#82/#21 |
| W-011 · 2026-12-02 | O-OWNER → A-ORIGIN-73 | Proxy/IP canonicalisation, IIS forwarding | #35 |
| W-012–W-014 · 2026-12-03 | O-OWNER → A-ORIGIN-73 | Guest hold policy, bounded readiness/log privacy, SMS budget | #31, #35, #30 |
| W-015–W-018 · 2026-12-03 | O-OWNER → A-ORIGIN-73 | Candidate safety, error-log privacy, bounded media reads, payment release gates | #37, #32, #18 |
| W-019–W-020 · 2026-12-04 | O-OWNER → A-ORIGIN-73 | Provider reversal provenance, operational alert delivery | #22 |
| W-021–W-024 · 2026-12-04 | O-OWNER → A-ORIGIN-73 | Windows host diagnosis and compatibility; owner-host work paused | #16, #94 |
| W-025–W-026 · 2026-12-05 | O-OWNER → A-ORIGIN-73 | Preview WAF canary; CMS route correctness | #35, #99 |
| W-027–W-028 · 2026-12-05 | O-OWNER → A-ORIGIN-73 | Oil Guide taxonomy and mobile flow | #37, PR #100–#102 |
| W-029 · 2026-12-05 | O-OWNER → A-CLAUDE-CODE | Offline code review (≈6.6/10); full payment/SMS infrastructure; fixed queue rows 1–19; migrations 0023–0025; Windows DB/migrate scripts (not executed). Local commits only. | STATUS §7, CHANGELOG |
| W-030 · 2026-12-06 | O-OWNER → A-CLAUDE-CODE | Read and consolidated all docs (≈37 active files → 17, archive removed); rewrote agent rules to one report + one-place-per-fact. Local commits only. | STATUS, AGENTS.md, CHANGELOG |
| W-031 · 2026-12-06 | O-OWNER → A-CLAUDE-CODE | Merged GitHub Issues + review into one prioritized queue T01–T36 in STATUS; fixed T01, T03, T05–T09, T22, T23, main parts of T02/T10, part of T13; migration 0026; Docker image now ships security middleware. Local commits only, not pushed | STATUS §7 |
| W-032 · 2026-12-07 | O-OWNER → A-CLAUDE-CODE | Applied owner decisions (D-012, D-013); fixed T11, T12, T14 (scripts), T16 (app side), T17–T21, T27–T31; on owner request ran Prettier repo-wide (T33) and split content-desk (T32). Local commits only, not pushed | STATUS §7, CHANGELOG |

| W-033 · 2026-12-11 | O-OWNER → A-ORIGIN-73 | Owner requested careful new-ZIP integration, verified Issue updates/closures and tests before the next VPS campaign; reviewed input, corrected payment/SMS/coupon/worker defects, preserved PR #104 install fix and consolidated governance. No owner-host or live DB work. | STATUS §9; integration PR and linked Issues |

| W-034 · 2026-12-11 | O-OWNER → A-ORIGIN-73 | Started the local roadmap with read-only schema-compatible readiness, preserving bounded probes/liveness; current source evidence and the remaining five packages are tracked in STATUS and the Issue #13 PR. | STATUS §2; #13 |

| W-035 · 2026-12-11 | O-OWNER → A-CODEX-HOST-VERIFY | Reported Server 2025 lab setup, PostgreSQL roles/migrations, private app and synthetic restore evidence; retained Windows full-suite failure and external/operational limits. | #16; Windows guide §0 |
| W-036 · 2026-12-12 | O-OWNER → A-CODEX-HOST-VERIFY | Verified symlink creation in the elevated child; reported 1 pass / 10 Linux-fixture failures and Edge launch, without reclassifying the full suite. | #16 |
| W-037 · 2026-12-12 | O-OWNER → A-CODEX-HOST-VERIFY | Reported private browser guest-checkout, inventory/media and Oil Guide flows; cleaned lab resources and returned four local doc edits; roadmap unchanged. | #16; STATUS host checkpoint |
| W-038 · 2026-12-12 | O-OWNER → A-ORIGIN-73 | Reviewed the returned four-file VPS diff against #16; condensed duplicated results, preserved attribution/unverified limits and reusable procedures; no host test rerun. | #16; documentation PR |

| W-039 · 2026-12-12 | O-OWNER → A-ORIGIN-73 | Continued T26/#94 with a portable private browser-output root and stronger path/collision guards; focused Linux checks and synthetic PNG/verdict smoke passed; native Windows verification runs in the same PR CI, no owner-VPS/provider action. | #94; STATUS §2 |

| W-040 · 2026-12-12 | O-OWNER → A-ORIGIN-73 | Continued T38/#37: shared bounded read-only transactions, failed-connection disposal and focused/disposable PostgreSQL verification; preserved mapping/safety gates and external acceptance. | #37; STATUS §2 |

| W-041 · 2026-12-12 | O-OWNER → A-ORIGIN-73 | Continued T39 with a reusable isolated browser commerce/admin campaign, synthetic fixture boundaries; Linux Node 22/24 passed; Windows module-load failures led to a private cold-cache/explicit-vendor fixture correction in PR #110, with the zero-error gate retained; keep provider/VPS criteria separate. | STATUS §2; #20/#22/#16 |

| W-042 · 2026-12-12 | O-OWNER → A-ORIGIN-73 | Continued T25/#37: synthetic JSON import through the shared importer body, generated views, real PostgreSQL view-only login, publication/provenance/safety gates and inventory-independent recommendations with actual storefront lookup; local checkpoint 683/0/3 and focused checks passed; PR #111 merged as 809ceb0 after all eight CI jobs and both CodeQL analyses; real dataset approval and external acceptance unchanged. | #37; STATUS §2 |

| W-043 · 2026-12-12 | O-OWNER → A-ORIGIN-73 | Continued final local package T40: authenticated-account coupon preview/status feedback, private PNG/XLSX and keyboard/receipt checks; shared the existing cold-cache/hydration/network fixture with Oil Guide mobile QA. Preserve atomic placement and all external gates; use focused local checks after the PR #111 full checkpoint, with required exact-head CI intact. | STATUS §2; T40 PR |

| W-044 · 2026-12-12 | O-OWNER → A-ORIGIN-73 | Verified main 751cd768 and all final #112 checks; local roadmap 6/6 complete. Continued #16/T41 with fresh-only Windows DB creation, typed confirmation, collision non-mutation, operator-secret cleanup and a native disposable-CI matrix; actual owner-host criteria stay open. | #16; Windows guide; STATUS §2 |

| W-045 · 2026-12-12 | O-OWNER → A-ORIGIN-73 | Recorded D-015 without changing engine/tests or approvals; preserved historical all-41 behavior as the implementation baseline and prepared a targeted owner-VPS operational test handoff. | Oil Guide §0; #37; STATUS |

| W-046 · 2026-12-12 | O-OWNER → A-CODEX-HOST-VERIFY | Fresh-main Windows install/build; native PostgreSQL blocked before launch, with host acceptance retained. | #16/#23; STATUS §2.2 |

| W-047 · 2026-12-12 | O-OWNER → A-CODEX-HOST-VERIFY | Focused checks passed; initial browser navigation failed; preserved cleanup and provisioning boundaries. | #16/#26; STATUS §2.2 |

| W-048 · 2026-12-12 | O-OWNER → A-CODEX-HOST-VERIFY | Diagnosed cold navigation and adjusted bounded readiness; final synthetic Edge campaigns passed, earlier failures retained. | #16/#37; STATUS §2.2 |

| W-049 · 2026-12-13 | O-OWNER → A-CODEX-WINDOWS-CONTINUE | Owner authorized browser-package publication and worker-failure repair; preserved local source commit, verified missing shell prerequisite and four focused passes; no merge/deployment/host provisioning approval inferred. | Browser-readiness PR; STATUS §2.2 |

| W-050 · 2026-12-13 | O-OWNER → A-CODEX-WINDOWS-CONTINUE | Owner authorized elevated-child symlink investigation; two guards passed, ten Linux fixtures remained unsupported on native Windows; fixed setup cleanup/diagnostics with assertions preserved. | PR #115; #16; STATUS §2.2 |

| W-051 · 2026-12-13 | O-OWNER → A-CODEX-WINDOWS-CONTINUE | Reviewed/merged #115; prepared native disposable PostgreSQL, protected operator config, roles, 25 migrations/idempotency and private app health; stopped app/DB, retained restricted lab artifacts and a policy-blocked temporary-secret cleanup. | #16/#23; STATUS §2.2 |

| W-052 · 2026-12-13 | O-OWNER → A-CODEX-WINDOWS-CONTINUE | Reviewed/merged #116; verified NSSM/Caddy provenance, prepared scoped identities, repaired PS7 virtual-account/registry/start handling, relocated the private release and verified native service/proxy readiness plus actual app-token boundaries; preserved accounts and stopped the private services/DB. | #16/#23; service-identities PR; STATUS §2.2 |

| W-053 · 2026-12-13 | O-OWNER → A-CODEX-WINDOWS-CONTINUE | Reviewed/merged #117 with green head/main CI; actual S4U/Limited DB/media backups and manual/time-triggered worker passed; missing/stale heartbeat alerts and failed-worker heartbeat preservation verified. Fixed task path/ancestor ACL and fail-closed service monitoring; after canceled UAC and an initial readiness failure, the final PS5.1 monitor-token check passed with HTTP 200/db connected and explicit service Running. Refreshed only an aging heartbeat prerequisite, reused prior successful tests, prepared the follow-up PR; tasks disabled and services/DB stopped. | #16/#23/#26; STATUS §2.2 |

| W-054 · 2026-12-13 | O-OWNER → A-CODEX-WINDOWS-CONTINUE | Reproduced/fixed duplicate Node PATH resolution, verified green #118 head/main CI and merged with approval; actual DB/media recovery matched 116 table fingerprints/25 migrations, retained originals and passed native app/task checks. Successful candidate, deliberate failed launch and compatible code rollback restored original bindings with unchanged DB/ledger; snapshots retained and services/tasks/DB stopped. | #16/#23/#27/#28; recovery PR; STATUS §2.2 |

| W-055 · 2026-12-14 | O-OWNER → A-CODEX-WINDOWS-CONTINUE | Reviewed/merged #119 with successful head/main CI; reused successful real overlap evidence. Preserved EndBoundary through registration and reproduced orphan Node with the real native worker invocation; kill-on-close job supervision passed focused argument/output/exit/descendant tests and actual S4U/Limited PT4M termination. Past-due true/false controls had no catch-up within 14 minutes, so missed-run/reboot acceptance stays open. Retained earlier failures and stopped/disabled lab state, without repeating successful application suites. | #16/#23/#26; scheduler follow-up PR; STATUS §2.2 |

| W-056 · 2026-12-14 | O-OWNER → A-CODEX-WINDOWS-CONTINUE | Reviewed/merged #120 with green head/main CI; prepared native virtual-account PG on a verified 2,197-file retained clone. One actual clean reboot recovered private PG/app/proxy and worker; initial monitor correctly alerted before readiness/heartbeat, later scheduled monitor passed. Preserved raw PS5 local/UTC evaluator failure; PS5/PS7 plus independent Node reconciliation established six offline boundaries, one late positive and zero negative executions without repeating the reboot. OID 17512/checkpoint-A/25 ledger names verified; six probes disabled, three services stopped/Manual and original dependencies restored. | #16/#23/#26; STATUS §2.2 |

| W-057 · 2026-12-14 | O-OWNER → A-CODEX-WINDOWS-CONTINUE | Reviewed/merged #121 with green head/main CI; actual unmodified create-database helper passed real console confirmation/secure input, cancellation, UTF8/operator ownership, SCRAM correct/wrong authentication and existing-target non-mutation on a separate fresh cluster. Retained stdin/console-wrapper/DPAPI/module-path setup failures, resumed the successful initdb checkpoint and normalized only the PS5 child environment. No bootstrap/migrations or prior successful suites repeated; original configs/cluster untouched, fresh DB/service retained stopped/Manual. | #16/#23; STATUS §2.2 |

| W-058 · 2026-12-16 | O-OWNER → A-ORIGIN-73 | Reconciled merged #117–#122 and Issue-thread host evidence against #23/#26/#28 acceptance; corrected stale canonical recovery/security status and retained #16/#27 and external gates. This is a repository evidence review, not independent VPS-log inspection or a new test/host operation. | #16/#23/#26/#28; STATUS §2.3 |

| W-059 · 2026-12-19 | O-OWNER → A-ORIGIN-73 | Requested a short roadmap; closed #31 using accepted monitoring plus 17 focused hold tests. A new Critical Vite advisory during publication required a scoped #32 dependency patch: fixed Vite 8.3.7, compatible semver/minimatch, zero final audit findings and fresh static/build/browser passes. Retained the private-install/upgrade and external gates, D-013/D-015 and prior evidence; no application-logic/policy or host changes. | #31/#32; STATUS §2.4 |

| W-060 · 2026-12-20 | O-OWNER → A-ORIGIN-73 | Local release review only, excluding VPS and provider Sandbox. Reproduced and fixed callback coercion and unverified retry-reference replacement, checked OTP and traffic limits, and retained external acceptance gates. | #21; STATUS §2.4 |

| W-061 · 2026-12-20 | O-OWNER → A-ORIGIN-73 | Continued the local review after #125. Reproduced and fixed stale and expired OTP redemption and guest cart ownership changes during login. Retained the full-suite cadence and external gates. | #30; T39; STATUS §2.4 |

| W-062 · 2026-12-21 | O-OWNER → A-ORIGIN-73 | Merged #126 after eight CI jobs and both CodeQL analyses passed. Verified its new login/cart interleavings on disposable PostgreSQL 16 with independent connections, then passed the actual local commerce/admin browser campaign. Closed the four-step local review in STATUS; all 12 Issues retain external or explicitly deferred criteria. | #30; #126; STATUS §2.4 |
| W-063 · 2026-12-21 | O-OWNER → A-ORIGIN-73 | Implemented D-017 customer flow and catalog ranking with synthetic integration and responsive navigation checks. Real publication and mappings remain pending. | T25/#37 |
| W-064 · 2026-12-21 | O-OWNER → A-ORIGIN-73 | Requested private all-stock design review. Fixed reciprocal protocol import and empty optional claim IDs. Verified the real v3.2 bundle on disposable PostgreSQL and checked Staging catalog read-only. No publication or stock changes. | T25/#37 |
| W-065 · 2026-12-22 | O-OWNER → A-ORIGIN-73 | Suspended customer access and discovery, preserved isolated tests and verified encrypted recovery of v4.1 Research Partial. | D-018 · #37 · Oil Guide handoff |
| W-066 · 2026-12-22 | O-OWNER → A-ORIGIN-73 | Completed the D-018 visibility follow-up. Applied a narrow 404 rule to legacy Vercel routes, retired residual catalog controls without erasing metadata and recorded the release sequence. | STATUS §1 · T25 |
| W-067 · 2026-12-22 | O-OWNER → A-CLAUDE | Owner asked to integrate the reviewed logo/icon redesign and delete the replaced images. Pushed branch claude/brand-assets-refresh; no merge or deployment. | public/assets/brand |
| W-068 · 2026-12-29 | O-OWNER → A-CLAUDE | Owner asked to update the site product images with the new bottle photos. Added bundled photos as a fallback and opened a PR; no merge or Production data change. | public/assets/products |
| W-069 · 2027-01-01 | O-OWNER → A-CLAUDE | Owner asked to put all 40 magazine articles on the site with a styled layout and complete SEO. Merged the renderer to main, then imported and published the articles in Production (content only). `SEARCH_INDEXING` not changed. | magazine |
