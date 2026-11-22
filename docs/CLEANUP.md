# CLEANUP.md — Structure & Efficiency Rules for AI-Assisted Coding
(For Antigravity AI agent working on this project.
Use alongside RULES.md and SECURITY.md. If the project has an
ARCHITECTURE.md, use it too. This file governs structure, reuse, and code
quality. SECURITY.md governs security. RULES.md governs process.
Applies to every task, not just periodic cleanup passes.)

---

## PROJECT SETUP (fill in once per project, then leave the rules below untouched)

| Placeholder | Fill in for this project |
|---|---|
| `[SHARED_DIR]` | Folder for reusable components/modules (e.g. `components/shared/`, `src/common/`) |
| `[SCOPED_DIR]` | Folder(s) for feature- or role-scoped code, if any (e.g. `app/[role]/_components/`, `features/*/`) |
| `[HIGH_VOLUME_AREAS]` | Parts of this app where lists can grow large or code runs often (e.g. order lists, map markers, event logs, feeds) |
| `[DB_QUERY_LAYER]` | Where database queries should be done (e.g. SQL, ORM query builder, repository classes) |
| `[EXISTING_LIBS]` | Libraries already in the project that solve common problems (e.g. date handling, maps, validation, routing) |

If the project has no scoped folders or no architecture doc, skip the rules
that mention them.

---

## 0. STANDING RULE: Cleanliness is part of "done," not a separate step

A task is not complete when the new feature works. It is complete when
the feature works **and** nothing obsolete, duplicated, or over-split was
left behind. Structure and efficiency are part of the same acceptance
criteria as "it runs."

If an instruction ("add X," "change Y") conflicts with existing structure,
or a near-duplicate of X may already exist, **flag it and ask before
building**. Do not silently comply and create inconsistency.

---

## 1. Why this file exists

Left unconstrained, AI coding tools default to the smallest, safest
*local* change for the task in front of them, not the healthiest outcome
for the codebase as a whole. Unchecked, this produces:

- New files created when a similar one already exists
- Old code left behind after a feature is replaced or moved
- The same logic duplicated across files instead of extracted once
- One-off files for things that belong inside an existing file
- Brute-force code that works in a demo and fails under real data
- Constant addition, with cleanup as something that "happens later"
  (it never does)

None of this breaks the app. The cost stays invisible until the codebase
has three slightly different versions of the same logic and nobody knows
which file is authoritative.

---

## 2. BEFORE creating any new file: mandatory checklist

Answer in order. **Stop at the first "yes" and act on it. Do not create a
new file.**

| # | Check | If yes |
|---|---|---|
| 1 | Does a file with this responsibility already exist anywhere in the project? (Search the whole codebase, not just the current folder.) | Extend or reuse it. Do not create a parallel version. |
| 2 | Is this a variation of something that already exists, rather than genuinely new? | Make the existing component/function accept the variation as a parameter or prop. Do not fork a second file. |
| 3 | Will this be used in more than one place *right now*, not "maybe later"? | If it is used in only one place, keep it inside the file that uses it. Extract it only once a second real usage exists. |
| 4 | Does this belong inside an existing file's scope? (a new field, a helper used by one component) | Add it inside the owning file. Do not create a new file "to keep things separate." |

Create a new file **only** if all four checks resolve to "no": it is
genuinely new, and will have more than one real usage, or it is a required
structural file (a page, route, or config the framework needs).

---

## 3. AFTER every change: mandatory cleanup checklist

Run before marking any change complete:

- [ ] Old code this change made obsolete (previous logic version, unused
      file, dead import) is removed now, not deferred
- [ ] Any file, component, or function left unused by this change is
      deleted, not kept "just in case"
- [ ] Any second way of doing something the codebase already did one way
      is consolidated into one
- [ ] Any two similar-but-slightly-different versions of the same
      component or logic are merged into one parameterized version
- [ ] Unused imports, variables, and leftover debug output are removed

---

## 4. No blind execution

Do not execute "add X" / "change Y" as an isolated action. Cross-check against:
- **The existing codebase.** Does something like this already exist that
  the requester may not have remembered? If so, say so before building a
  duplicate.
- **The project's structure docs** (ARCHITECTURE.md or equivalent, if any).
  Does this fit, or does the request imply a structural change that
  should be flagged first rather than built around silently?

Conflict between the instruction and existing structure: flag and ask.
Never silently comply in a way that creates inconsistency.

---

## 5. One file, one responsibility, and don't over-split

- One file, one clear purpose. Don't cram unrelated concerns into a single
  file just to reduce file count.
- Don't split one small, cohesive piece of logic into several tiny files
  "to be modular." A 15-line component doesn't need its own folder with an
  index file, a types file, and a styles file.
- **Test:** if you can't describe a file's purpose in one sentence, it is
  doing too much, so split it. If a file is under roughly 30 lines and
  exists only because "everything gets its own file," it is over-split, so
  merge it into its parent.

---

## 6. Reuse hierarchy

Check in this order before writing new code:

1. **`[SHARED_DIR]`**: does an existing shared piece already do this, or
   nearly do this with a small parameter addition? Extend it.
2. **`[SCOPED_DIR]`**: does an existing scoped piece do this, and does a
   second scope now need the same shape? Move it into `[SHARED_DIR]` with
   parameters. Do not duplicate it into the second scope.
3. **Genuinely new**: build it in the correct location, following the
   section 2 checklist.

---

## 7. Dead code has no grace period

No commented-out code, unused files, or superseded components kept "in
case we need it later." Version control is what "in case we need it
later" is for. If it is unused after this task, delete it in the same
task, not a future one.

---

## 8. Efficient code, not brute-force code

The most literal solution an AI reaches for is often the least efficient
one. "It works" is not the same as "it's well written." Check for these
patterns before accepting generated code.

### 8A. Data handling

| Pattern to catch | Fix |
|---|---|
| Nested loop checking every item against every other | Use a Map/Set/dictionary lookup, or an index or spatial index |
| Filtering, sorting, or aggregating in application code after loading everything | Do it in `[DB_QUERY_LAYER]` (`WHERE`, `ORDER BY`, `GROUP BY`) |
| DB or API call inside a loop (N+1) | One query with a join, or one batched call |
| Many separate inserts/updates in a loop | One batched insert/update |
| Query returns an unbounded result set | Add pagination or a hard `LIMIT`; every list endpoint needs a page size cap |
| `SELECT *` when only a few columns are used | Select only the needed columns |
| Frequently filtered or joined column has no index | Add an index (propose it first, per RULES.md) |
| Same expensive or external data requested repeatedly for the same input | Cache it with a sensible expiry |
| Reimplementing something `[EXISTING_LIBS]` or a standard library already solves | Use the existing library |

### 8B. Async and network

| Pattern to catch | Fix |
|---|---|
| Independent async calls awaited one after another | Run them in parallel (`Promise.all` or equivalent) |
| Polling a server every second or two for live updates | Use WebSockets/SSE, or longer polling with backoff |
| A request fired on every keystroke, scroll, or map movement | Debounce or throttle it |

### 8C. Frontend

| Pattern to catch | Fix |
|---|---|
| Component re-fetches data it already received | Pass data down as props; fetch once |
| Expensive or frequently rendered component re-renders due to new inline objects or functions passed as props | Memoize (`useMemo`, `useCallback`, `React.memo` or equivalent), only where it is actually expensive |
| Heavy components or libraries (maps, charts, editors) loaded on first paint when not needed yet | Lazy-load or code-split them |
| Full-size images served where small ones are shown | Resize and compress; use responsive image handling |

### Efficiency self-check before accepting any generated code

1. Loop inside a loop? Could it be a lookup instead?
2. Is the same data fetched more than once unnecessarily?
3. Could the database do this filtering or sorting faster?
4. Is a DB or API call sitting inside a loop?
5. Does this reimplement something a library already provides?
6. Does this query return an unbounded, unpaginated result set?
7. Is an index missing on a column this query filters or joins on?
8. Are independent async calls awaited one after another?
9. Is something expensive recomputed or refetched when it could be cached?
10. Does a high-frequency user action trigger a request on every event?

If any answer is yes, ask for the more efficient version before accepting
the code.

### When this applies, and when it doesn't

This applies to code that works on lists that can realistically grow large
or that runs repeatedly (`[HIGH_VOLUME_AREAS]`, anything run on every
render or request). It does **not** apply to small, fixed-size, one-time
operations. Don't turn a 10-item loop into an indexed lookup, and don't
memoize a trivial component. That is wasted effort for no real gain.

---

## 9. Self-review prompt (run before marking any task done)

Ask this explicitly, and read the answer rather than skimming it:

> "List every file you created or modified in this task, and confirm:
> (1) none duplicate existing functionality,
> (2) no old or obsolete code was left behind,
> (3) each new file is used in more than one place or is a required
>     structural file,
> (4) no brute-force pattern from section 8 was introduced."

If any answer is unclear, the task is not finished. Review the specific
files against this checklist before moving on.

---

## 10. Making this file actually work

A checklist file nobody points to changes nothing. The AI only respects
rules present in its current context, not rules that merely exist
somewhere in the repo.

- Reference it in prompts that create or change code: *"Before building
  this, check CLEANUP.md's pre-creation checklist."* Don't assume the tool
  checks on its own.
- Run section 9's self-review as a follow-up message after any non-trivial
  AI-generated change, before accepting it.
- Do a human pass periodically (weekly, or before each major feature):
  open the file tree, look for duplication or orphaned files, and
  cross-check against this file. A human catching what slipped through is
  still the real safety net.