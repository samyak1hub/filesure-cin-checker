# AI review

- The first test draft contained an extra closing parenthesis in the year table. TypeScript and Vitest rejected the file before executing any tests. Removed the extra token and reran both commands.
- The first browser run started before Playwright finished installing its pinned Chromium build. Its four launch failures did not exercise the application. Completed installation before rerunning the suite.
- A secondary reference disagreed with the government ASI manual about FLC. The implementation uses the government meaning and the source notes record the conflict.

This file records observations from development. The ai-chats directory is reserved for original conversation exports from the applicant.
The initial README assumed the default GitHub Pages address would work. Pages inherited an account-level custom domain and anonymous verification failed. Published to Vercel Hobby, exercised the sample in an anonymous browser, and updated the live link.

- Review of the assignment found short CIN attempts beginning with U or L followed by a digit could be classified as LLPIN. Updated the format heuristic and added a regression test.
