# Independent audit — 18 December 2026

Second-opinion pass over the state described in CONTINUATION_REVIEW.md.
Everything below was checked directly against the repository on this machine.
No test was re-executed in this pass; see "Not verified" at the end.

## Blocking finding: Parts 1–5 are not in the GitHub repository

`git ls-tree -r origin/main` returns five files:

    .gitignore
    README.md
    part0/0.4.md
    part0/0.5.md
    part0/0.6.md

`git ls-files` counts 5 tracked files in total. `git status` shows
`part1/` through `part5/` as untracked, and `.gitignore` as modified.
There are two commits: `962b64f` (Part 0) and `6b4f708` (initial).

Submission happens by pointing the course at the GitHub repository, so no
part beyond Part 0 is submittable in the current state, independently of
whether the code is correct. This has to be resolved before any submission
step for Parts 1–5.

## Reported results, checked

| Claim in handover | Actual |
| --- | --- |
| Backend 59/59 | 60/60, 0 skipped, 0 todo (`backend-regression.stdout.log`) |
| Vitest 4/4 | 4/4 — matches 4 `test()` calls in source |
| Playwright 8/8 | 9/9 — matches 9 discovered tests |

The handover's figures are stale; CONTINUATION_REVIEW.md's figures (60, 4, 9)
are the current ones. No test is disabled: a scan for `.skip(`, `.only(`
and `todo:` across the Part 4 backend tests, Part 5 component tests and the
Playwright specs returns nothing, so the pass counts are not the result of
suppressed cases.

## Credential audit — clean

All 12 candidates in `credential-audit-final.json` were re-checked by host
pattern only, without reading values:

- `part3/phonebook/.env.example`, `part4/bloglist/.env.example`,
  `part5/bloglist-e2e/playwright.config.js`,
  `part5/bloglist-e2e/tests/helpers.js`,
  `part3/phonebook/tests/phonebook.test.js` — loopback (`localhost` /
  `127.0.0.1`) only.
- `part4/bloglist/tests/{auth,blog,user}_api.test.js` — test-account
  fixtures, no host component.
- No file in the candidate set matches a populated Atlas URI
  (`mongodb+srv://user:pass@…`).

Real environment files are ignored and untracked:
`git check-ignore` resolves `part3/phonebook/.env` and `part4/bloglist/.env`
to their local `.gitignore` line 2, and `git ls-files | grep .env` returns
nothing. Nothing sensitive is committed or staged.

Caveat retained from the previous pass: pattern scanning is scoped, not a
proof that no secret exists.

## Part 3 dist — required, keep the ignore exceptions

`part3/phonebook/app.js:119`:

    app.use(express.static(path.join(__dirname, 'dist')))

The backend serves the frontend itself, so `dist/` must exist on the
deployed instance at runtime. The two `.gitignore` exceptions
(lines 160–161, un-ignoring `/part3/phonebook/dist/`) are therefore correct
and should stay — this is also the approach the course material itself takes.

Gap: `part3/phonebook/package.json` has only `start`, `dev`, `test`, `lint`.
The course's `build:ui` / `deploy:full` helper scripts are absent, so the
build is reproduced by hand. Worth adding before deploying.

Part 3 remains genuinely incomplete regardless: 3.10, 3.11 and 3.21
(public deployment) and 3.12 (Atlas) are not done.

## Playwright exit code — reconciled

Both records are accurate; they describe different conditions.

| Run | Duration | Result | Exit |
| --- | --- | --- | --- |
| `part5-audit-20261218-144459/playwright-full` | 10.6 min | 4 passed, 5 failed | 1 |
| `playwright-final` (≈3 min later) | 1.1 min | 9 passed | 0 |

Same specs, same assertions, 10× duration difference. In the wrapper run,
Vitest (145s + 46s), lint (78s), build (64s) and the backend suite (93s) —
about seven minutes of CPU — ran before Playwright started. All five
failures are timeouts, not assertion failures. The wrapper's exit 1 is
resource starvation, not application behaviour.

The wrapper exit code is honest and should not be edited to match. Note
though that the response was to raise the limits (90s per test, 30s per
assertion, 120s per server start), which hides contention rather than
removing it. The durable fix is to stop running the browser suite
concurrently with the rest of the wrapper.

## Part 5 requirements audit

`part5/REVIEW.md` maps 5.1–5.31 to specific files and is accurate against
the tree as it stands; spot-checked `App.jsx`, `BlogForm.jsx`,
`BlogDetails.jsx`, `Navigation.jsx`, the two component test files and the
four spec files, all present as described.

Two things it correctly refuses to paper over, which matter for submission:

1. 5.7, 5.13 and 5.14 are marked **historical** — the behaviour they
   required was replaced by the 5.24–5.27 routed version. The course accepts
   the final state of an incremental application, so this is acceptable, but
   there is no committed snapshot of the intermediate stages.
2. Passing the current suites establishes that the code works. It does not
   establish which exercises were personally completed.

Open behaviour question flagged in the review and still true: a signed-in
non-owner can like another user's blog. That is consistent with the course
application, so it is a note, not a defect.

## Not verified in this pass

The suites were not re-executed here. The repository is reached through a
Linux mount of the Windows folder; `node_modules` holds Windows binaries and
the loopback MongoDB that the tests require runs on the Windows host, so a
re-run from this side would not be a valid reproduction. The pass counts
above are read from the previous run's logs and corroborated statically
(test counts in source, absence of skip markers). A genuine re-run has to
happen on Windows.
