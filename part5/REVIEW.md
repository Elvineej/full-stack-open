# Part 5 review • 18 December 2026

Use this audit with the [Part 5 material](https://fullstackopen.com/en/part5/). It covers the final routed version of Bloglist. The application lives in `part5/bloglist-frontend`, the browser suite in `part5/bloglist-e2e` and the API in `part4/bloglist`. Component filenames below are relative to `src/components`.

## How to read the evidence

The course [accepts the final version](https://fullstackopen.com/en/part0/general_info/) of an incremental application. The last routing exercises deliberately change the earlier UI and replace tests. Earlier stages marked **historical** have a checkpoint in PROJECT_PROGRESS.md, but the repository lacks a committed snapshot of those stages. Confirm what you actually completed before choosing a count. Passing the current tests alone cannot establish that history or your understanding.

## [Login and creation](https://fullstackopen.com/en/part5/login_in_frontend/)

| Exercise | Evidence and review point |
| --- | --- |
| 5.1 | `App.jsx`, `LoginForm.jsx`, `services/login.js` and Vite's API proxy handle login and hold the result in state. The original login-only landing page is historical. 5.24 now gives everyone the list at `/`. |
| 5.2 | `restoreUser`, login and logout save, read and remove the same local storage entry. Browser tests reload after login and after logout. |
| 5.3 | A signed-in user submits via `BlogForm` and the blog service. The browser test reloads to check persistence. |
| 5.4 | `Notification` renders success and failure messages above the routes. An effect clears each message after five seconds and cancels the previous timer. |

## [Components and interactions](https://fullstackopen.com/en/part5/props_children_and_component_refs/)

| Exercise | Evidence and review point |
| --- | --- |
| 5.5 | The new-blog link opens a protected form. Creation and Cancel return to the list. A regression check reopens the form and verifies the discarded draft is gone. The earlier inline version is historical. |
| 5.6 | `BlogForm.jsx` owns the three input values and submission flag. It passes the data to the parent and clears after success. |
| 5.7 | **Historical.** The previous expand/collapse interaction was replaced by the linked detail view in 5.25. The surviving `Togglable.jsx` alone cannot establish prior behaviour. |
| 5.8 | `handleLike` sends a PUT with the changed likes field. This API merges supported fields with MongoDB's `$set` and retains the creator, so the full replacement payload in the example is unnecessary here. |
| 5.9 | PUT populates the saved owner and the UI keeps the prior user if needed. The browser checks the byline immediately after a like. |
| 5.10 | `BlogList.jsx` sorts a copy in descending order. The sorting test checks three counts and titles on reload. |
| 5.11 | The creator gets the remove button. `window.confirm` precedes DELETE, and the API verifies ownership. Tests cover owner and non-owner behaviour. |
| 5.12 | `eslint.config.js` and `npm run lint` cover the frontend. |

## [Component tests](https://fullstackopen.com/en/part5/testing_react_apps/)

| Exercise | Evidence and review point |
| --- | --- |
| 5.13 | **Historical.** The earlier test for a collapsed title and author was replaced in 5.27. The final list includes a likes column. |
| 5.14 | **Historical.** The earlier button-to-expand test was replaced in 5.27. Navigation and details now have browser coverage. |
| 5.15 | `Blog.test.jsx` clicks Like twice as a signed-in reader and verifies two calls with the blog. |
| 5.16 | `BlogForm.test.jsx` checks all field values, a single callback and cleared fields. |

## [Browser tests](https://fullstackopen.com/en/part5/end_to_end_testing/)

| Exercise | Evidence and review point |
| --- | --- |
| 5.17 | Separate Playwright project, two test servers and a login form test. The test opens `/login` because 5.24 changes the default route. |
| 5.18 | `auth.spec.js` resets fixtures, creates a user and tests both login outcomes. |
| 5.19 | `blogs.spec.js` creates a post and finds it on the reloaded list. |
| 5.20 | Detail-view likes increment and survive a reload. |
| 5.21 | The owner confirms deletion. The list is empty after refresh. |
| 5.22 | The same post is inspected as owner, guest and another user. Only the owner sees Remove. |
| 5.23 | `sorting.spec.js` votes on three entries, navigates back to the table and checks the order twice. |

## [Routing and styling](https://fullstackopen.com/en/part5/react_router_ui_frameworks/)

| Exercise | Evidence and review point |
| --- | --- |
| 5.24 | `main.jsx`, `App.jsx` and `Navigation.jsx` implement browser routing, public list, login and logout. Both auth transitions lead to `/`. |
| 5.25 | `BlogDetails.jsx` resolves `/blogs/:id`. Guests can read. The UI hides Like from guests and the API now rejects unauthenticated PUTs. A signed-in reader can like another person's blog. |
| 5.26 | `/create` redirects guests to login. Successful creation and deletion navigate back to the list. |
| 5.27 | Three component tests distinguish guest, reader and owner capabilities. |
| 5.28 | Routed browser tests exercise both login outcomes, creation, liking and deletion. The ownership and ordering checks were retained. |
| 5.29 | Both forms use Material UI inputs, buttons, layout and panels. |
| 5.30 | Navigation uses AppBar and Toolbar. Notifications use Alert with the corresponding severity. |
| 5.31 | The detail card lays out title, author, URL, likes, creator and permitted actions. |

## Independent walkthrough

- [ ] Start from a logged-out window. Predict what the root and creation routes will show, then try both. Explain what the browser retains after a reload and what logout clears.
- [ ] Compare a failed login with a successful one. Trigger two notifications close together. Explain which timer should remain active.
- [ ] Cancel a draft, create a post, and like it from a second account. Identify the state that changes, the value that must survive the response and the code that protects ownership.
- [ ] Explain why hiding a button cannot enforce access in the API. Find the tests for unauthenticated requests and a different user's delete attempt.
- [ ] Trace one component test and one browser test. Explain which faults each could miss. Revisit the historical exercises and reconstruct the interaction yourself if unsure.
- [ ] Confirm the exercises you personally completed. Check the repository contents and remote access before recording a part once in [My submissions](https://studies.cs.helsinki.fi/stats/courses/fullstackopen). Do not count work based solely on this checklist.
