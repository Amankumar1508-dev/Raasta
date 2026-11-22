# SECURITY.md — Security-First Rules for Vibe Coding
(For Claude Code, Cursor, Copilot, or any AI agent working on this project.
Use alongside CLEANUP.md — that file governs structure/reuse, this one governs security.
Every rule below applies to every file generated in this project. No exceptions.)

---

## 0. STANDING RULE: Discuss before implementing anything security-sensitive

This is not optional and applies before every other rule below.

Before writing code that touches **any** of the following, stop and explain
your plan in plain language first — do not implement silently and move on:
- Authentication or authorization logic
- Database access rules / row-level security
- A new API route, especially admin/role-restricted ones
- Anything involving a secret, key, or credential
- Payment, file upload, or user-data-exposure logic

State: *what this checks, what it allows, what it denies, and where
(frontend/backend) the enforcement actually lives* — then wait for
confirmation before writing the code, unless I've explicitly told you to
proceed without asking for a given task.

If you are unsure whether something counts as security-sensitive, treat it
as if it does.

---

## 1. THE CORE RULE: Backend enforces, frontend displays

This is the root cause of nearly every real-world vibe-coding breach
(Tea app, Moltbook, Lovable/CVE-2025-48757, Chat & Ask AI, Quittr, Base44).

**The following must ALWAYS be implemented and enforced on the backend —
never in frontend code, never only as a hidden button or disabled UI state:**

- Authentication checks (is this a valid, logged-in user?)
- Authorization checks (is THIS user allowed to access THIS specific
  resource — not just "are they logged in at all")
- SQL/database query construction and execution
- Input validation and sanitization
- Rate limiting
- Secret/API key usage
- Business rules and classification logic

Frontend code may **display** the result of these checks (e.g. hide an
admin button) but that display logic is UX only and is never the actual
security boundary. Assume any frontend check can be bypassed by someone
calling the API directly.

**Self-test for every protected feature:** "If someone opened dev tools and
called this endpoint directly with curl, bypassing every button and form,
what could they do?" If the answer isn't "exactly what the backend rules
allow, nothing more," it's not done.

---

## 2. Authentication & Authorization

- Use established auth libraries — never hand-roll auth from scratch
  (NextAuth.js, Clerk, Supabase Auth, Auth0, Passport.js, lucia-auth, or
  your existing Spring Security setup).
- Passwords must NEVER be stored in plain text. Use **bcrypt (min cost 12)
  or argon2** — never MD5/SHA1/plain hashing.
- JWTs signed with a strong secret (min 32 chars, from env only), short
  expiry (15m–1h). Refresh tokens in httpOnly cookies, never localStorage.
- Every request must verify BOTH: identity (AuthN) AND permission for the
  specific resource being accessed (AuthZ). Checking one without the other
  is the #1 real-world failure pattern — write both checks, every time.
- Never implement an authorization check inverted or by exclusion-list
  logic without restating in plain language what it blocks vs. allows —
  this exact inversion bug hit 170+ production apps (CVE-2025-48757).
- Rate-limit login/auth endpoints and implement account lockout after
  repeated failed attempts.
- For every protected endpoint, write the negative test before considering
  it done: call with no token (must reject), call with a valid token but
  someone else's resource ID (must reject), then confirm the legit case works.
- Explicit role/permission check on every admin or sensitive route —
  never rely on the route simply not being linked in the UI.

---

## 3. SQL & Database Security

- Always use an ORM (Prisma, Drizzle, SQLAlchemy, Mongoose, Hibernate/JPA)
  or fully parameterized queries.
- **Never** build a query via string concatenation or interpolation with
  user input — no exceptions, no "just this once."
- All of this lives in the backend only. The frontend never constructs or
  sends raw query fragments.
- Apply least privilege: the DB user/service account should only have the
  permissions it actually needs, not full admin rights.
- Do not return raw DB errors to the client — they leak schema info.
- **Database access rules (Firebase/Supabase-style):** never leave a rule
  as `allow read: if true` / `allow write: if true`, even temporarily. This
  exact default exposed 406M records in one real breach and 39K+ users in
  another. Every collection/table needs an explicit rule scoped to the
  owning user or role, written in the same commit as the feature — not a
  "secure it later" TODO. If you're not fully sure a rule is correctly
  scoped, say so and ask for review instead of shipping a guess.

---

## 4. Secrets & Environment Variables

- ALL API keys, tokens, database URLs, and credentials live in `.env`
  files (or the platform's secret manager) — never hardcoded, never
  "temporarily inline to test."
- `.env`, `.env.local`, `.env.*.local` must always be in `.gitignore` —
  generate/verify this on every new project.
- Frontend code must NEVER contain a raw secret. For Next.js/Vite: only
  `NEXT_PUBLIC_` / `VITE_` prefixed vars belong client-side, and those must
  never be secret keys (only genuinely public values, e.g. a Stripe
  publishable key — comment clearly when this is intentional).
- Backend secrets are accessed via `process.env.VAR_NAME` / equivalent and
  are never echoed back in any API response.
- Generate a `.env.example` with variable names only, no real values.
- If a new secret is needed, tell me the exact variable name expected and
  ask me to set it — do not invent a placeholder and proceed as if it's live.
- Before every commit: secrets should be caught by a scanner
  (gitleaks/truffleHog/GitHub secret scanning), not just assumed absent.

---

## 5. Input Validation & Sanitization

- Never trust user input, from any source (form, API, file, URL param).
- Validate on the **server side only** — client-side validation is UX
  convenience, never a security control, and must be duplicated on the
  backend regardless of what the frontend already checked.
- Use schema validation: `zod`/`yup`/`joi` (JS/TS), `pydantic` (Python),
  Bean Validation (`@Valid`, Spring Boot).
- Validate: type, length/size, allowed characters, required fields, enum
  membership.
- Sanitize all strings before storing or rendering to prevent XSS.
- File uploads: validate MIME type AND extension server-side — never trust
  the client's claimed type.
- Reject invalid input with a clear `400 Bad Request` and log the attempt.

---

## 6. Rate Limiting

- Every public-facing endpoint needs rate limiting — this is a backend
  concern, enforced server-side, not a frontend "disable button after
  click" trick.
- Suggested defaults (adjust per use case):
  | Endpoint type | Limit |
  |---|---|
  | Auth (login/register/reset) | 5 requests / 15 min / IP |
  | General API | 60 requests / min / IP |
  | AI/LLM proxy endpoints | 10 requests / min / user |
  | File uploads | 5 requests / min / IP |
- Libraries: `express-rate-limit` (Node), middleware + `lru-cache` or
  Upstash Redis (Next.js/Edge), `slowapi` (FastAPI), `Flask-Limiter`
  (Flask), Bucket4j / Resilience4j (Spring Boot).
- Return `429 Too Many Requests` with a `Retry-After` header.
- Never silently swallow a rate-limit rejection on the frontend — surface
  a clear message to the user.

---

## 7. CORS

- No wildcard `*` origin in production, ever.
- Explicitly whitelist only the frontend origin(s) that should call the API.
- Restrict allowed HTTP methods per endpoint to only what's needed.

---

## 8. HTTP Security Headers

Set these always (use `helmet` for Node, `django-csp`/manual for other stacks):
- `Content-Security-Policy` — restrict script/style sources
- `X-Frame-Options: DENY` — prevent clickjacking
- `X-Content-Type-Options: nosniff`
- `Strict-Transport-Security` — force HTTPS
- `Referrer-Policy: strict-origin-when-cross-origin`
- Remove `X-Powered-By` to avoid leaking framework info.

---

## 9. File Upload Safety

- Validate MIME type AND extension server-side.
- Strict size limits (e.g. 5MB images, 25MB documents).
- Store outside the web root, or in a cloud bucket (S3/GCS/Cloudinary).
- Never serve uploaded files with executable permissions.
- Rename to a UUID on storage — never trust/use the original filename.
- Scan for malware if uploads are public-facing or sensitive.

---

## 10. Error Handling & Logging

- Never return stack traces, raw error messages, or internal file paths to
  the client in production. Generic message only: "Something went wrong,"
  not the raw exception.
- Log full error detail server-side (timestamp, user ID if available,
  route, sanitized input) — use Sentry/Datadog/Logtail or equivalent.
- Distinguish 4xx (client error) from 5xx (server error) — don't use 500
  for validation failures.
- Every error path must actually be handled, not left to throw unhandled
  and leak a default framework error page.

---

## 11. Dependency Security

- Never install a new package without telling me the exact name and
  getting confirmation first — no silent `npm install` on something the
  AI decided it needed.
- Before installing anything AI-suggested, verify the package actually
  exists and is legitimate (real downloads, real repo, not a suspiciously
  new/empty one) — hallucinated package names get squatted by attackers
  ("slopsquatting") and this is a real documented supply-chain vector.
- Never upgrade an existing dependency version without asking.
- Run `npm audit` / `pip-audit` / `mvn dependency-check` after installs
  and address high/critical findings.
- Avoid unmaintained packages (no updates in 2+ years) for anything
  security-relevant.
- Pin versions in production (`package-lock.json`, `requirements.txt`, etc.).

---

## 12. XSS / Content Security

- Never use `dangerouslySetInnerHTML` in React unless content is sanitized
  with DOMPurify first.
- Never use `eval()`, `new Function()`, or `innerHTML` with dynamic/user
  content.
- Avoid inline `<script>` tags — external files only, so CSP can be enforced.

---

## 13. AI/LLM-Specific Rules (WeatherHealthGPT / context engine / any LLM call)

- Never send raw user input directly into a prompt without treating it as
  untrusted — isolate it from system instructions to reduce prompt
  injection risk.
- Always set a `max_tokens` limit on LLM calls to prevent runaway cost.
- API key for the model lives server-side only — all LLM calls route
  through the backend, never called directly from the browser.
- Log token usage per user/session to detect abuse.
- Implement per-user/session token budgets.
- Validate and sanitize LLM output before rendering in the UI (generated
  content can itself carry an XSS payload).
- Model output must never directly trigger a sensitive action (sending an
  alert, modifying a record, deleting data) without a rule-based check in
  between — treat model output as a suggestion, not an authorized command.

---

## 14. Pre-Deploy Checklist

Before every deploy, confirm:
- [ ] `.env` is not committed to git (and never was, check history too)
- [ ] All secrets are set in the hosting platform's env config, not left
      as placeholder/dev values
- [ ] Debug mode / verbose logging is OFF in production
- [ ] Database is not publicly exposed (private network / connection pooling)
- [ ] Database rules are NOT default-open (`allow read/write: if true`)
- [ ] HTTPS enforced, no HTTP in production
- [ ] Rate limiting active on all public endpoints
- [ ] CORS restricted to known origins only
- [ ] Unused/test/debug API routes are removed or protected
- [ ] Admin routes require explicit role check server-side, tested with a
      non-admin token
- [ ] Test data / seed accounts / sample credentials are removed
- [ ] Ran negative auth tests: unauthenticated request, wrong-user-ID
      request, both rejected correctly

---

## 15. What "not ible code blindly" means in practice

Combined with CLEANUP.md's reuse/structure rules, the standing behavior for
any AI agent on this project is:

1. **Discuss before implementing** anything in section 0's list.
2. **Backend enforces, frontend displays** — never the reverse, never "for now."
3. **Ask before adding a dependency or a new secret.**
4. **Restate the auth logic in plain language** before/after writing it, so
   it can be checked for inverted logic, not just "looks like it works."
5. **Treat every protected endpoint as broken until the negative test
   passes**, not just the happy path.
6. When unsure whether something is security-sensitive — it is. Ask.

---

## 16. Demo Device Notice (`ss_role` Cookie)

The `ss_role` cookie used in the Hospital & Organization dashboards is strictly a **presentation and demonstration device** for interactive UI view switching during stakeholder demonstrations. **It is NOT a security boundary.**

In production:
- Client-side cookies and role-toggles must never be trusted for access control.
- Role-based authorization (Hospital Owner, Receptionist, Lab Staff, Organizer) MUST be authenticated server-side and enforced via Supabase Row-Level Security (RLS) database policies and authenticated session tokens (JWT) as mandated in Section 1 and Section 2.
- Any attempt to access protected operational endpoints or clinical records without a verified backend session must be rejected with HTTP 401/403.