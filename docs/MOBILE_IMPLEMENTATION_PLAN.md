# CollabEngines Mobile: evidence-backed implementation plan

Status: `SCOPED_REVIEW_ONLY`

This branch is a non-published planning and dependency-baseline branch. It does
not connect the app to a production API, ship a native build, upload to
TestFlight or Google Play, change the VPS, change LIVE billing, or expose a
secret.

## Decision

The mobile repository is an Expo/React Native scaffold, not a release-ready
mobile client. The safe implementation boundary for this pass is the contract
and release plan below. Runtime authentication, tenant-bound API access,
approval mutation, notifications and offline synchronisation remain gated until
the corresponding server contracts are approved and testable.

## Evidence from the mobile repository

Observed at commit `e0a50cbd3df638a7c44f6b892ebc701da197e431` on 2026-12-06:

| Area | Evidence | Assessment |
| --- | --- | --- |
| UI | `App.tsx` contains one static screen and four informational cards. The `Pressable` at `App.tsx:30` has no handler. | Prototype only; no workflow is connected. |
| Dependencies | `package.json` contains Expo, React, React Native, `expo-status-bar`, TypeScript and React types only. Expo SDK 54's expected React Native patch is `0.81.5`; the scaffold originally pinned `0.81.4`, which this branch corrects and locks. | No auth, navigation, secure storage, database, file, notification or test library is present. |
| Configuration | `app.json` sets the app name/slug, `collabengines` scheme, iOS bundle ID and Android package. | Basic identifiers exist; there is no EAS project, build profile, signing, notification, privacy or deep-link release configuration. |
| Repository shape | The tracked tree contains only `App.tsx`, `README.md`, `app.json`, `package.json` and `tsconfig.json`. | There are no native `ios/` or `android/` projects, tests, CI workflow, API client or screen/navigation structure. |
| Documentation | `README.md:19` explicitly says authentication, API connectivity, secure storage, push, deep links, offline reconciliation, device testing and store release are unverified. | The README correctly describes the current maturity. |

Verification performed on this branch:

- `npm install --ignore-scripts --no-audit --no-fund` completed successfully;
- `npm run typecheck` passed;
- `npx expo config --type public` resolved SDK `54.0.0` and iOS/Android platforms;
- `npx expo-doctor` reached `16/18` checks after the React Native patch alignment. The remaining two checks (Expo config schema and React Native Directory metadata) could not fetch remote metadata because `exp.host` returned `EAI_AGAIN`; they remain unverified, not failed by a local project error;
- no device build, simulator run, TestFlight upload, Google Play upload or production API call was performed.

## Backend evidence and mobile implications

The referenced backend sources provide a useful server-side contract, but they
do not yet provide a mobile identity/session contract.

| Mobile concern | Existing backend evidence | Safe conclusion |
| --- | --- | --- |
| API shape | [`PARTNER_DECISION_COVERAGE_API_CONTRACT.md`](https://github.com/solarascope/pre-check-exposure/blob/a6a9cbf5003a6b9effe8c095c8ba9aa721855a4c/docs/api/PARTNER_DECISION_COVERAGE_API_CONTRACT.md) targets `POST /v1/decision-events`, `POST /v1/situation-updates`, `POST /v1/coverage-runs`, `GET /v1/coverage-runs/{id}`, `GET /v1/decision-records/{id}`, `GET /v1/artifacts/{id}` and `GET /v1/usage`. | Treat this as a v0 contract target, not a mobile production endpoint. Freeze a versioned OpenAPI/JSON schema before wiring screens. |
| Required decision data | The contract requires an idempotency key, assessment type, vertical, scenario, owner role, blocking mode, requested outputs, situation, reliance target and desired outcome; evidence and risk context are optional. | The first client request must be assembled from typed fields, not free-form UI text, and must preserve the server's validation enums. |
| Tenant isolation | [`partnerApiCore.ts`](https://github.com/solarascope/pre-check-exposure/blob/a6a9cbf5003a6b9effe8c095c8ba9aa721855a4c/supabase/functions/_shared/partnerApiCore.ts) authenticates a hashed partner key, binds reads to `client_id`, checks sandbox/production status, scopes, entitlements and idempotency payload binding. [`20260816134000_partner_api_sandbox.sql`](https://github.com/solarascope/pre-check-exposure/blob/a6a9cbf5003a6b9effe8c095c8ba9aa721855a4c/supabase/migrations/20260816134000_partner_api_sandbox.sql) keeps the tables service-role-only with RLS enabled. | The mobile bundle must never contain a partner API key, service-role key, admin token or bridge HMAC material. A user/session gateway must bind the authenticated subject to the server-side client/tenant before forwarding. A client-supplied tenant ID is not an authorization boundary. |
| Decision review | The contract response is designed to return safe metadata, readiness status, missing evidence, recommended actions, decision-record ID, artifact IDs and revisit trigger. | A read-only review screen is a bounded first runtime slice once the authenticated read contract exists. Do not claim approval or readiness from a local UI state. |
| Evidence capture | The contract accepts evidence metadata, while the current read family only exposes artifact retrieval. | Define an upload/attachment contract first: ownership, MIME/size limits, encryption, malware handling, retention, signed URL lifetime and deletion. Do not invent a client-side file upload route. |
| Approval | The sandbox coverage surface records `approval_required` and `PENDING_REVIEW`; its health response states `customer_approval_mutation:false`. | The mobile app may display pending review, but must not implement an approval button that pretends to mutate state. An explicit online approval endpoint, actor identity, authority check, step-up policy, idempotency and audit response are owner gates. |
| Human/agent collaboration | The available API sources describe bounded assessment and evidence records, not messaging, task assignment or agent conversation endpoints. | Keep collaboration as a later contract slice. Do not add a chat or autonomous action channel to the prototype. |
| Notifications | No notification registration, event, push-token or deep-link contract is present in the mobile repo or referenced API contract. | Push and deep links require a server event schema, token lifecycle, permission UX, revoked-token handling and a safe route resolver before implementation. |
| Offline behavior | The API contract requires idempotency; backend usage and audit records are server-side. | Queue evidence drafts locally with a deterministic idempotency key, but require an online server response for approvals and other consequential mutations. Define retry, conflict and expiry rules before adding a database dependency. |
| Audit records | The partner API persists request audit events and usage records keyed by client/key/run. | The server remains the source of truth. The client may retain a redacted local outbox and request ID, but must never represent a local-only approval as durable audit evidence. |

The supplied API candidate is also not a mobile release dependency: [PR #1251](https://github.com/solarascope/pre-check-exposure/pull/1251) is still draft/open and changes only the entitlement product-slug mapping in [commit `e0f402d`](https://github.com/solarascope/pre-check-exposure/commit/e0f402d59ed6c1f24a6c593bbc020c108496d929). It has no mobile authentication, review, upload, approval or notification contract. It must not be treated as deployed or production-approved.

## Proposed implementation sequence

Each slice should land behind tests and a reviewable server contract. One
writer owns each slice; no store publication is part of the engineering work.

1. **Contract gate**
   - Publish versioned schemas for session/bootstrap, tenant context, coverage-run request/response, decision-record read, artifact upload/read, approval mutation, notification event and sync conflict.
   - Specify sandbox versus production base URLs and how the server derives `client_id` from the authenticated identity.
   - Add fixture payloads and negative cases for missing idempotency, invalid enum, expired session, wrong tenant, revoked entitlement, duplicate request and stale approval.

2. **Mobile foundation**
   - Add navigation and typed API modules without embedding credentials or hard-coding a production URL.
   - Add an auth/session adapter selected by the approved server contract; store only short-lived tokens/refresh material in the platform secure store.
   - Add a bootstrap response that returns the permitted tenant/workspace display data and capabilities. The app must render a locked boundary state until that response succeeds.

3. **Read-only decision review**
   - Render the server's decision record, evidence status, authority boundary, gaps, recommended actions and revisit trigger.
   - Keep all readiness and approval states server-derived; display `needs_review` and `needs_evidence` distinctly.
   - Verify cross-tenant read denial with two sandbox clients before enabling the screen outside fixtures.

4. **Evidence capture**
   - Capture structured notes and approved attachments locally with redaction/size checks.
   - Upload through the approved artifact contract, then associate the returned artifact ID with the coverage run using idempotency.
   - Show pending, uploaded, rejected and expired states; never silently discard a failed upload.

5. **Approval and escalation**
   - Add an online-only approval mutation only after the backend supplies actor/authority checks, an idempotent command, server audit receipt and a conflict response.
   - Require explicit review of the exact decision version and show the server receipt after success.
   - Escalation can initially be a server-recorded request; it must not execute the underlying consequential action.

6. **Notifications and collaboration**
   - Register push tokens through an authenticated endpoint, scope them to the session/device, and support revocation.
   - Use signed/opaque notification references resolved by the server; do not put decision bodies or secrets in push payloads.
   - Add collaboration only when task/agent ownership and message retention are separately approved.

7. **Offline and audit hardening**
   - Use an encrypted local store for drafts/outbox records and a deterministic retry key.
   - Apply an explicit conflict policy: evidence drafts may be merged or replayed; approvals never auto-replay after a stale decision version.
   - Redact logs, attach request IDs to server receipts, and test reinstall, clock skew, duplicate replay, revoked session and interrupted upload.

8. **Release readiness**
   - Add EAS/build profiles only after the owner supplies the approved Apple/Google accounts and signing path.
   - Produce internal iOS and Android builds, test on real devices, verify deep links, push permissions, secure storage, offline recovery and accessibility.
   - Complete privacy/data-safety declarations, terms/privacy/support URLs, crash-reporting review, deletion/retention behavior and store metadata.

## Security and privacy review checklist

- No partner API key, Supabase service-role key, admin token, Stripe secret, bridge signing material or other server credential is shipped in JavaScript, native config, logs or crash reports.
- Authentication uses the approved identity/session contract; logout revokes or invalidates refresh material and clears local tenant data.
- Every server read/write is bound server-side to the authenticated tenant; client-provided `tenantId`, `clientId` or workspace labels are display data only.
- Decision and evidence content is minimized in local storage, notifications, analytics and logs; sensitive evidence is not copied into push payloads.
- Attachment handling specifies allowed types, size limits, signed URL lifetime, encryption, retention, deletion and any EXIF/malware treatment.
- Approval actions require the exact decision version, actor/authority validation, online confirmation, idempotency and a durable server receipt.
- Sandbox and production are separate at base URL, identity, keys, data and build configuration; a production build cannot silently fall back to sandbox.
- Threat-model cases include stolen device, copied bundle, token replay, cross-tenant identifier substitution, notification disclosure, duplicate submit, offline stale approval and revoked entitlement.

## Owner gates

The following remain explicitly owner-gated and are not changed by this branch:

| Gate | Required owner decision/evidence |
| --- | --- |
| Mobile identity | Choose the authenticated session/BFF contract and the tenant bootstrap response. |
| Production API | Approve the versioned mobile API, sandbox proof, cross-tenant denial proof and exact deployment SHA before production use. |
| Approval semantics | Approve the server-side approval mutation, authority/step-up rules and audit receipt. |
| Notifications | Approve event payload minimization, token registration/retirement and deep-link behavior. |
| Privacy/security | Approve data categories, retention/deletion, attachment policy, analytics/crash reporting and store disclosures. |
| Apple/Google release | Supply/approve signing accounts, bundle/package ownership, store metadata and reviewer credentials. |
| Publication | Dave/owner explicitly approves any TestFlight upload, Google Play upload, public listing, production API activation or release publication. |

## Branch scope and handoff

This branch contains:

- this evidence-backed plan;
- a `.gitignore` for generated Expo/dependency files and secrets;
- a committed `package-lock.json` produced by the verified dependency install;
- the Expo SDK 54-compatible React Native patch alignment from `0.81.4` to `0.81.5`.

It intentionally contains no runtime API wiring, credentials, native build,
store metadata, production configuration or publication action. The next safe
implementation slice is contract fixtures plus a read-only sandbox bootstrap;
it should not start until the Mobile identity and Production API gates above are
resolved.
