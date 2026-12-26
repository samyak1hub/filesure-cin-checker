# Registry Desk — CIN & LLPIN Checker

A static bulk identifier checker built for the FileSure AI Builder internship assignment. Independent recruitment submission. [Live application](https://filesure-cin-checker-eight.vercel.app/)

## Run locally

Use Node 24.12+ or Node 26 and npm. From the repository root:

```sh
npm ci
npm run dev
```

Paste one identifier per line or choose **Load sample**. Select **Check identifiers** or press Ctrl+Enter (Command+Enter on macOS). Expand a result for decoded fields and character-level findings. Filters preserve input order. CSV exports all matching rows across pages and prefixes formula-like cells with an apostrophe for spreadsheet safety. Open CSV columns as text to preserve leading zeros.

## Implementation

React, strict TypeScript, Vite, Tailwind CSS and Lucide React. The validator in `src/validate.ts` operates on strings and accepts an injectable year. `src/reference.ts` holds the supported code tables. `src/types.ts` defines results. App handles input, and Results handles filtering, pagination, result summaries, per-row copy and CSV. Forty results render at a time. Input stays in memory and clears on reload. See `DESIGN.md` for the FileSure visual research and implementation decisions.

Blank lines are skipped. Only surrounding whitespace and ASCII letter case are normalized. Positions are one-based Unicode character positions within the normalized identifier. Source line numbers include blank lines. Duplicate tags point to the first matching normalized line. Malformed inputs receive diagnostics for the closest attempted format using length and prefix heuristics.

**Valid** means the supported structure and reference checks passed. **Invalid** identifies malformed segments. **Review** indicates a structurally plausible identifier containing an unsupported code. The checker cannot confirm issuance, current listing or registration status. Industry codes are displayed verbatim. The year check depends on the local clock. See [research and limitations](SOURCES.md).

## Tests and release

```sh
npm test
npm run build
npx playwright install chromium
npm run e2e
npm run bench
```

Browser tests run against a local production preview. See [measured results](TESTING.md) and [AI review](AI-REVIEW.md). To publish a build to the configured GitHub Pages branch, run `npm run deploy` with repository write access. The public release runs on Vercel Hobby using the included Vite build settings.

Original conversation exports belong in `ai-chats/`. The applicant adds those files and submits the assignment manually.
