# Verification

Windows, Node v26.13.0, Intel Core i5-10300H. Tests used the dependency versions recorded in package-lock.json.

| Check | Observed result |
| --- | --- |
| Strict TypeScript and Vite production build | Passed |
| Vitest | 71 passed |
| Playwright, Chromium 161, desktop 1440 × 900 | 2 passed |
| Playwright, Chromium 161, mobile emulation 375 × 812 | 2 passed |
| axe-core automated audit on the expanded invalid sample and LLPIN reference | Zero reported violations at both sizes |
| JavaScript exceptions and console errors in sample workflow | Zero observed |
| Document overflow on the sample and a 500-character malformed input | None at either viewport |

Browser checks exercised keyboard skip navigation, input focus, Ctrl+Enter, empty submission, example loading, native details expansion, invalid filter, CSV download, reset, reference switching, and navigating a 1,000-row batch. Automation includes axe contrast rules. Physical devices, non-Chromium engines and a human screen-reader session were outside this run.

## Validator benchmark

Five warm-ups, then 25 measured runs using performance.now(). Reused input strings alternate unique generated CINs and LLPINs. Timing covers splitting, normalization, validation, field decoding and duplicate detection. Generation, rendering and result assertions are outside the timed interval.

| Input lines | Median | 95th percentile |
| ---: | ---: | ---: |
| 1,000 | 4.80 ms | 6.76 ms |
| 10,000 | 47.93 ms | 54.96 ms |

Run `npm run bench` to repeat. Device, process load and runtime affect the measurements.
## Public release

A fresh anonymous Chromium session received HTTP 200 at https://filesure-cin-checker-eight.vercel.app/. Loading the sample and running the checker produced five rows and a valid count of four.

## Follow-up check

After the short-CIN classification fix, 72 Vitest tests and 4 Playwright desktop/mobile tests passed. The strict TypeScript/Vite build passed.

## December 27 verification

The production build and 88 unit tests passed. All 10 Playwright checks passed in installed Chrome (five desktop, five mobile emulation). A temporary route served dist files directly because localhost connections were blocked. This run does not verify hosting. Coverage includes multi-cell paste protection, single diagnostics and duplicate CIN layout.

