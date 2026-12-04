# RallyTally E2E Test Suite

Playwright end-to-end tests (JavaScript, Page Object Model) for the public site
<https://www.rallytally.in/>.

This folder is self-contained. It does not touch the root Playwright project
(`C:\Users\204761\Downloads\Claude`).

## Prerequisites

- Node.js 18 or newer (tested with Node 26)
- Network access to `https://www.rallytally.in/`

## Setup

```powershell
cd C:\Users\204761\Downloads\Claude\rallytally-tests
npm install
npx playwright install chromium
```

## Run

```powershell
npx playwright test                 # run everything (chromium)
npx playwright test --list          # list all tests with IDs
npx playwright test --grep @smoke   # smoke subset
npx playwright test --grep @mobile  # mobile and narrow viewport tests
npx playwright test --grep @login   # authenticated tests (skipped unless configured)
npx playwright test tests/theme.spec.js
npx playwright test -g "NAV-006"    # a single test by ID
npx playwright test --headed        # watch the browser
npx playwright show-report          # open the HTML report
```

## Configuration

Optional settings live in a local `.env` file (git-ignored). Copy `.env.example` to
start.

| Variable | Purpose | Default |
| --- | --- | --- |
| `RALLYTALLY_BASE_URL` | Target site | `https://www.rallytally.in/` |
| `RALLYTALLY_STORAGE_STATE` | Path (relative to this folder) to a Playwright storage-state JSON for an authenticated organizer session | empty (`@login` tests skip) |

No credentials are stored or required. The site signs in with Google only (no
username/password form). To run `@login` tests, sign in manually once, save the
storage state, and point `RALLYTALLY_STORAGE_STATE` at it. Do not commit that file.
The `auth/` folder and `*.storage-state.json` are git-ignored.

## Layout

```
rallytally-tests/
├── playwright.config.js   # projects, reporter, timeouts, artifacts
├── package.json
├── pages/                 # Page Objects: locators and actions only, no assertions
│   ├── BasePage.js
│   ├── HomePage.js
│   ├── AuthDialog.js
│   └── ContactSection.js
├── tests/                 # Specs (all assertions live here)
│   ├── navigation.spec.js     NAV-*
│   ├── auth-dialog.spec.js    AUTH-*
│   ├── theme.spec.js          THEME-*
│   ├── contact.spec.js        CONT-*
│   ├── responsive.spec.js     MOB-*
│   ├── resilience.spec.js     ERR-*
│   └── login.spec.js          LOGIN-* (@login, env-gated)
└── utils/
    ├── fixtures.js        # injects page objects and a pageErrors collector
    ├── helpers.js         # link collection and anchor helpers
    └── testData.js        # routes, labels, contact data, special URL inputs
```

## Test IDs

Each test title starts with an ID: `<AREA>-<NNN>`. Use the ID with `-g` to run one test.

| Prefix | Area |
| --- | --- |
| NAV | Navigation, anchors, history, link integrity |
| AUTH | Sign-in dialog (Login, Get started, hero CTAs) |
| THEME | Light/dark toggle and persistence |
| CONT | Contact section and footer |
| MOB | Mobile, 320px boundary, and tablet viewports |
| ERR | Unknown routes, special/malformed URL input, XSS probe, refresh, offline, failed assets |
| LOGIN | Authenticated session (skipped unless configured) |

Tags in titles: `@smoke`, `@mobile`, `@login`.

## Scope and known limits

- The public site has no search, listing, checkout, or contact form, so those flows
  are not covered. Input edge cases (empty, malformed, special characters, long
  boundary strings) are tested through URLs and the sign-in dialog, which is the
  only interactive input surface.
- The sign-in dialog is Google-only. Tests stop at the Google SDK request, which is
  intercepted, and never complete an OAuth login.
- `@login` tests assert only public page chrome until the real post-login UI is
  documented.

## Known defects (tracked with `test.fail`)

These tests are expected to fail today. They are marked `test.fail`, so the run stays
green. When a defect is fixed, the test passes, Playwright reports it as unexpectedly
passing, and you should remove the annotation.

| ID | Finding |
| --- | --- |
| NAV-006 | The "Tournaments" nav link points to `/#tournaments`, but no element with that id exists. |

Other findings that are documented as current behaviour rather than failures:

- ERR-002: unknown routes serve the homepage instead of a "not found" page (no real 404).

## Reports and CI

- HTML report: `playwright-report/` (open with `npx playwright show-report`).
- Traces, screenshots, and videos for failures: `test-results/`.
- In CI (`CI=true`), retries are 2 and workers are 2.
