# Continuation review

Updated 18 December 2026.

The repository has implementation files for Parts 0–5. Only Part 0 is committed and present on the remote main branch at 962b64f. No new commit, push or course submission was performed. Read part5/REVIEW.md for the exercise-by-exercise audit and independent walkthrough.

The current official [core course requirements](https://fullstackopen.com/en/part0/general_info/) cover Parts 0–5. They list 72 exercises for a passing grade and distinguish the certificate from university credit, which also requires the exam. The same page retains older certificate wording about Parts 0–7. Use the live submission system to confirm your personal eligibility. No eligibility or submission count is asserted here.

Part 3 remains incomplete for public deployment exercises 3.10, 3.11 and 3.21, and the Atlas requirement of 3.12. Local MongoDB is working. The backend directly serves its dist directory, so the existing Git ignore exceptions are retained. Three current build files match the freshly built frontend byte for byte. One unreferenced old bundle was archived under .verification. An isolated database browser check passed creation, reload persistence and deletion. Public hosting, Atlas and the root README deployment URL remain pending.

Parts 1–2 and the Part 3 frontend passed fresh builds and lint. Part 3 backend lint and all 30 tests passed. Its lint configuration still emits a Stylistic deprecation warning. Part 5's build emits a bundle-size warning.

The initial Part 5 wrapper had correctly recorded an older failed run with six selector timeouts. A separate corrected log showed eight passes without an exit marker. This audit added a Cancel regression and an API authorization regression, restored Cancel and required authentication for PUT. Signed-in non-owners can still like a blog. The form test now pastes complete values to avoid unnecessary per-character Material UI renders. Fresh run logs and actual exit codes are under .verification/part5-audit-*. The first audit run exposed resource-sensitive timeouts and was retained, not overwritten.

## Credential inspection

A fresh scan reproduced 12 candidates. The previous scanner's exact manifest was unavailable, so correspondence to its original 12 cannot be proven.

| Locations | Classification |
| --- | --- |
| part3/phonebook/.env.example lines 2–3 | Local database URI and commented Atlas template |
| part3/phonebook/tests/phonebook.test.js line 14 | Unique local test database |
| part4/bloglist/.env.example lines 2–3 | Local development and test database addresses |
| part4/bloglist/tests/auth_api.test.js lines 14, 66 | Test account and incorrect-login fixtures |
| part4/bloglist/tests/blog_api.test.js line 19 | Test account fixture |
| part4/bloglist/tests/user_api.test.js line 19 | Test account fixture |
| part5/bloglist-e2e/playwright.config.js line 31 | Restricted local E2E database |
| part5/bloglist-e2e/tests/helpers.js lines 8, 14 | Isolated E2E account fixtures |

Additional broad matches were dependency versions, a password-length boundary case, another failed-login input and the verification wrapper's local URI. The private backend environment is ignored and untracked. Its signing key was compared internally against candidate files with no reuse found. No values are included here. Pattern scanning is a scoped check, not a guarantee that all possible secrets have been identified.

## Part 6 and 7 preparation

The official [Part 6 instructions](https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-state-management/chapter-1) and [Part 7 instructions](https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-extension/chapter-1) require complete starter structures in separate submission repositories. The materials cover Zustand and esbuild. They encourage an independent attempt before AI review. You confirmed that no attempt exists yet and asked for starters and review checks.

Prepared local repositories beside this repository:
- C:/Users/elakk/Desktop/uni/fs-statemanagement
- C:/Users/elakk/Desktop/uni/fs-extension

All 76 and 44 upstream files respectively were copied and initially verified byte for byte. Upstream revisions were 676919a2766f4dd52ecee027924ffe385f236bc8 and 9684b8e1a260fffa7de96326041341916d945375. A missing comma in anecdotes/package.json was repaired, and npm install reconciled its stale lockfile. Dependencies installed for all nine packages. All four starter applications build. Test discovery finds 6 Unicafe, 14 Anecdotes, 13 Query Anecdotes, 20 routed anecdotes and 17 Bloglist tests. Chromium installed and launched successfully.

Unicafe and routed anecdotes lint pass. Anecdotes has an unused store setter. Query Anecdotes has three unfinished-code lint errors and a missing process declaration in server.js. These are recorded starter baselines. Exercise behaviour is not implemented or claimed as passing. The Bloglist directory is still the official placeholder.

Keep supplied tests intact. The upstream workflows target xmain and need enabling on main at each completed exercise checkpoint. Part 7 currently skips displayed exercise number 16, while its supplied tests require a persistentUser service. Recheck the live material before declaring that section complete.

Before implementing Unicafe, write your state shape, proposed actions, derived-statistics formulas and handling of zero votes. Then implement your attempt and run unicafe-tests with npm test. Check initial zeros, each feedback button, totals, average and positive percentage. Explain why immutable updates trigger subscribers. Compare the supplied initial-zero-table expectation with the Part 1 empty state and follow the current supplied tests.

For Part 7, first complete the preceding learning, then sketch useField and reset without spreading reset onto a native input. Explain how useAnecdotes will share state across routes and how HTTP failures affect local state. Run routed-anecdotes-tests after your attempt. Later migrate Bloglist into the supplied client/server structure and review the test README for routes, users, comments and persistence.

No chapter was locked, warmup answered, remote repository created or coursework submitted. Student review and the live course submission steps remain pending.

The final rerun passed Vitest 4/4 after the form-input change. Playwright server startup allowances were increased to 120 seconds after the machine took over two minutes to load Vitest. Individual browser tests retain their 30-second limit.
Final verification on 18 December 2026 passed backend 60/60, Vitest 4/4, frontend lint and build. The complete wrapper run recorded exit 1 because its browser tests timed out under load. A separate final Playwright run passed 9/9 in 1.1 minutes, exit 0, saved in .verification/playwright-final.log and .verification/playwright-final.exitcode. Browser timeouts are now 90 seconds per test, 30 seconds per assertion and 120 seconds per server startup. This supersedes the earlier statement about retaining 30-second tests. No assertions were removed. The failed runs are preserved. No official submission or independent student review is claimed.
