# Security Architecture & Audit Report — LabEducationDZ

## Current Data & Access Control Model

LabEducationDZ uses a multi-tenant Firestore hierarchy rooted at `/schools/{schoolId}/...` paired with an Express API server (`server.ts` + `server/routes/*`) hosted on Cloud Run.

### 1. Firestore Security Rules Summary (`firestore.rules`)

| Collection / Path | Read Access | Write Access | Key Protections |
|---|---|---|---|
| **Global Default** (`/{document=**}`) | Denied | Denied | Explicit deny-all baseline |
| `/users/{userId}` | Owner or verified Project Owner | Owner (non-privileged fields) or Project Owner | Blocks client escalation of `isAdmin`, `roleOverride`, `disabled`, and `Admin` role |
| `/admins/{adminId}` | Self or Project Owner | Project Owner only | Prevents unauthorized admin registration |
| `/schools/{schoolId}/logs/{docId}` | `isSchoolMember(schoolId)` | `create`: `isSchoolMember(schoolId)`; `update/delete`: Project Owner only | Append-only audit logs prevent member tampering or deletion |
| `/schools/{schoolId}/daily_reports/{docId}` | `isSchoolMember(schoolId)` | Non-teacher staff (`director`, `censor`, `lab_manager`, `economist`) | Protects `directorVisa` / `censorVisa` fields by role; teachers read-only |
| `/schools/{schoolId}/budget_*`, `purchase_orders`, `equipment_scrapping`, `suppliers` | `isSchoolMember(schoolId)` | `director`, `economist`, `lab_manager`, or Project Owner | Prevents teacher and unauthorized modifications to procurement/budget data |
| `/schools/{schoolId}` core inventory & lab ops (`chemicals`, `equipment`, `glassware_*`, `chemical_waste`, `consumables`, `maintenance`, `safety_equipment`, `teachers`, `timetable`, `lab_schedule`, `pedagogical_tracking`) | `isSchoolMember(schoolId)` | Non-teacher school staff (`director`, `censor`, `lab_manager`, `economist`) | Teachers retain read access and write access to `activity_requests`, `loan_requests`, `safety_incidents` |
| `/schools/{schoolId}/{collectionName}/{docId}` (remaining subcollections) | `isSchoolMember(schoolId)` | `isSchoolMember(schoolId)` | Membership verified via `/users/{uid}.schoolId` or matching `uid`; cross-school reads/writes blocked |
| `/schools/{schoolId}/glassware_studio_images/{imageId}` | `isSchoolMember(schoolId)` | `isSchoolMember(schoolId)` | Strict schema validation (`isValidStudioImageId`, `isValidGlasswareStudioImage`), max image size, immutable `createdBy`/`id` |
| `/school_metadata/{schoolId}` | `isSchoolMember(schoolId)` or Project Owner | `isSchoolMember(schoolId)` or Project Owner | Scoped strictly to owning school members |
| `/registered_schools/{schoolId}` | `get`: any signed-in user; `list`: Project Owner only | Creator (`directorUid == auth.uid`) or `isSchoolMember(schoolId)` | Enforces immutable `directorUid` on updates; directory `list` blocked for non-owners (`GET /api/schools/registered` returns `{ id, name, wilaya }` only) |
| `/login_aliases/{aliasId}` | `get` only (`isValidAliasId`) | Owner (`uid == auth.uid`) + `isValidLoginAlias` | Enumeration (`list`) disabled; prevents overwriting another user's alias |
| `/teacher_claims/{code}` | `get` only (`isValidTeacherCode`) | School member or unclaimed claimer (`claimedUid == auth.uid`) | Claiming restricts diff to `['claimedUid', 'claimed', 'claimedEmailHint', 'updatedAt']` |
| `/user_ai_secrets/{userId}` | `get` only for `isOwner(userId)` | Owner only (`isValidUserAiSecret`) | `list` disabled; stores AES-256-GCM ciphertext (`encryptedKey`, `iv`, `authTag`) only — plaintext keys never persisted to Firestore |
| `/_connection_test_/{id}` | Signed-in `get` for `connectivity_check` / `ping` only | Denied (`false`) | `list` and all writes disabled |
| `/diagnostics_log/{id}` | Project Owner or author (`testBy == email`) | `create` if signed-in; update/delete Project Owner only | Prevents reading other users' diagnostics |

### 2. Server API Security Controls (`server/routes/*` & `server/middleware/*`)

- **Authentication (`requireAuth`)**: Firebase ID token verification via `firebase-admin` on all privileged routes:
  - `POST /api/gemini`, `POST /api/gemini/transcribe`, `POST /api/gemini/tts`, `POST /api/gemini/glassware-identify`, and `POST /api/admin/ai-insights`
  - `GET /api/schools/registered` and `POST /api/schools/search`
  - `GET/PUT/DELETE /api/user/ai-key`, `POST /api/user/ai-key/verify`, and `POST /api/user/ai-key/test`
  - `POST /api/glassware/web-image-search` and `POST /api/glassware/fetch-web-image`
  - `POST /api/pdf-proxy`
- **Public Read-Only Directory Endpoints**: `GET /api/schools/wilayas` and `GET /api/schools/wilaya/:id` serve static non-PII national school directory data behind IP rate limiting (`ipApiLimiter`).
- **Rate Limiting**: Per-user sliding window limiter (`userGeminiLimiter`) on Gemini, authenticated school search, glassware proxy, and PDF proxy routes, plus IP limiter (`ipApiLimiter`) on session and public directory routes.
- **Per-User AI Key Vault**: User-supplied Gemini API keys are encrypted server-side with AES-256-GCM (`server/lib/aiKeyCrypto.ts`) using `AI_KEY_ENCRYPTION_SECRET` before storage in `user_ai_secrets/{uid}`.
- **SSRF & Proxy Hardening**: `server/lib/ssrfDns.ts` resolves DNS and blocks private, loopback, link-local, and metadata IP ranges on `POST /api/pdf-proxy` and `POST /api/glassware/fetch-web-image`, enforcing HTTPS-only targets, domain allowlists, and response byte limits.
- **Cloud Storage Rules (`storage.rules`)**: Scopes `/schools/{schoolId}/**` and `/users/{userId}/**` via `firestore.exists(/databases/(default)/documents/...)` membership checks, restricts file sizes (25 MB school, 15 MB user), and confines `wp-content/` Ministry bulletins (`application/pdf`) writes to verified admins.

### 3. Deployment & Environment Notes

- **Single Full-Stack Host (Cloud Run)**: Express (`server.ts`) serves both the compiled Vite SPA (`dist/`) and `/api/*` endpoints behind a single origin, eliminating split static/API host mismatches.
- **Least-Privilege School Directory Access**: `/registered_schools/{schoolId}` restricts `list` queries in `firestore.rules` to `isProjectOwner()` (used by `AdminDashboard`), while keeping single-document `get` (with `isValidSchoolId`) available for deterministic canonical ID linking. Secondary onboarding/linking lookups call `GET /api/schools/registered` behind `requireAuth` and IP rate limiting, projecting only `{ id, name, wilaya }` with pagination (`page`, `limit <= 50`) so director names, emails, phones, and addresses are never exposed via directory listing.

