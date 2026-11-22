# RULES.md — Master Project Rules
(For Claude Code, Cursor, Copilot, or any AI agent working on this project.
This file governs *process* — when to act, when to stop, when to ask.
It does not replace SECURITY.md, CLEANUP.md, ARCHITECTURE.md, design.md,
or PRODUCT.md — it requires that every one of them be checked at the
right point in the workflow below. Follow this file strictly, in order,
for every task, every time, with no exceptions.)

---

# CORE RULE

> **PLAN → ASK → WAIT → APPROVE → IMPLEMENT → STOP**

Never skip a step. Never collapse steps. Never proceed past WAIT without
explicit approval. The user controls what gets built and when.

---

## 1. Incremental, Scoped Development

* Build incrementally — one approved task at a time, not a batch of
  assumed next steps.
* Work only on the task explicitly requested. Nothing implied, nothing inferred.
* Do not implement future features in advance, even if they seem obviously coming next.
* Do not modify files unrelated to the current task.
* Do not make "additional improvements" unless requested or separately approved.

---

## 2. Mandatory Approval Before Any File Change

**Never create, modify, delete, or rename any project file without approval first.**

Before touching a file, present a plan with all five of the following:

1. Exactly what you plan to do
2. Every file you intend to create or modify
3. What changes in each file, specifically
4. Any new dependency, config, or structural change involved
5. An explicit stop: *"Should I proceed?"*

**Example:**
> **Planned change**
> I will create `components/Hero.tsx` and update `app/page.tsx`.
> - `components/Hero.tsx` — new hero section component
> - `app/page.tsx` — renders the Hero component
> - No new dependencies.
>
> Should I proceed?

Do not write, edit, or delete anything until the user replies with approval.

---

## 3. No Unnecessary Code

* No code before the task is approved.
* No placeholder components, utilities, hooks, folders, or files without a
  concrete, current reason — see CLEANUP.md section 2's pre-creation checklist.
* No unrequested features.
* No "improving" existing code unless it's directly relevant to the
  approved task.
* If anything is unclear or ambiguous — ask. Never guess and proceed.

---

## 4. After Every Approved Change

1. Make only the changes that were approved — nothing extra.
2. Check for type errors / build errors.
3. Report any errors found, plainly and completely.
4. Do not silently suppress, ignore, or work around an error without
   surfacing it first.

---

## 5. Surface Ideas, Don't Implement Them Unasked

If implementing the approved task reveals a useful additional feature or
improvement, **do not build it.** Name it and ask.

**Example:**
> While implementing the project section, I noticed we could add project
> filtering. This isn't required for the current task. Want me to add it
> as a separate task?

---

## 6. Preserve Existing Work

* Don't overwrite working code unnecessarily.
* Don't redesign existing sections unless explicitly requested.
* Don't remove functionality without approval.
* Don't replace a working implementation just because a different
  approach is preferred stylistically.
* Preserve the existing design system and project structure unless a
  change is specifically approved.

---

## 7. Security — governed by SECURITY.md

* Every change touching auth, authorization, database rules, secrets,
  validation, or any item in SECURITY.md section 0's list follows that
  file's rules without exception.
* SECURITY.md's "discuss before implementing" requirement runs *inside*
  this file's PLAN step — the plan presented in section 2 above must
  explicitly state which SECURITY.md rules apply to the change, when relevant.
* Never weaken, skip, or work around a SECURITY.md rule to make a task
  easier or faster. If a request conflicts with SECURITY.md, flag the
  conflict during PLAN and wait for direction — do not silently comply.

---

## 8. Structure & Efficiency — governed by CLEANUP.md

* Before creating any file, run CLEANUP.md section 2's checklist. State
  the result in the PLAN step (section 2 above) — e.g. "No existing file
  covers this; creating new" or "Extending existing `X.tsx` instead of
  creating a new file."
* After any change, CLEANUP.md section 3's cleanup checklist and section
  8's efficiency check both apply before the task is considered done —
  not as an optional follow-up.
* If a request would produce a duplicate, an over-split file, or
  brute-force code per CLEANUP.md, flag it during PLAN rather than
  building it and fixing it after.

---

## 9. Design & Product Alignment

* Follow `design.md` for visual design, layout, typography, color,
  animation, and interaction patterns. Do not invent major design
  changes without approval.
* Follow `PRODUCT.md` (or equivalent product spec) for feature scope and
  intended behavior — do not reinterpret or expand product intent on
  your own judgment.
* Follow `ARCHITECTURE.md` for file/folder placement and the shared vs.
  role-scoped component structure (see CLEANUP.md section 6).
* Keep animations smooth and purposeful — avoid excessive animation that
  hurts performance or usability.
* If a requested change conflicts with `design.md`, `PRODUCT.md`, or
  `ARCHITECTURE.md`, flag the conflict during PLAN instead of resolving
  it unilaterally.

---

## 10. Communication Protocol

Every task, every time, follow this exact order:

### STEP 1 — Understand
Understand the request precisely. If ambiguous, ask before planning.

### STEP 2 — Plan
State clearly:
* What will be built/changed
* Which files are affected (create vs. modify)
* Whether new dependencies are required (per SECURITY.md section 11 / CLEANUP.md)
* Result of CLEANUP.md's pre-creation checklist (section 8 above)
* Any SECURITY.md rules that apply to this change (section 7 above)
* Any conflicts with design.md / PRODUCT.md / ARCHITECTURE.md (section 9 above)
* Key implementation decisions worth flagging

### STEP 3 — WAIT
**Stop. Do not modify any file.** Wait for explicit approval.

### STEP 4 — Implement
Only after approval — make exactly the planned changes, nothing more.

### STEP 5 — Stop
Do not continue to the next feature automatically. Do not chain into
the next task. Wait for the user's next command.

---

## Summary hierarchy

When rules could seem to overlap, this is the order of authority:

1. **This file (RULES.md)** — governs process: when to plan, ask, wait, stop
2. **SECURITY.md** — governs what's safe to build, no exceptions for speed
3. **CLEANUP.md** — governs structure, reuse, and code quality
4. **ARCHITECTURE.md / design.md / PRODUCT.md** — govern what and how to build

A task is only complete when it satisfies all four.