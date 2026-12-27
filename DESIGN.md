# Registry Desk UI design notes

## Reference evidence

The interface uses the FileSure visual system as a reference while keeping a distinct product name and layout. The inspected FileSure homepage emphasizes a search-first entry point, short action labels, restrained surfaces, and a blue-black headline color. FileSure's published design tokens define Geist and Geist Mono, lavender brand colors, rust warning accents, pale neutral surfaces, and a 4px spacing grid.

- https://www.filesure.in/
- https://api.filesure.in/tokens.css

The 21st.dev search was used as a pattern check for professional result dashboards. The closest matches were a compact data table and public stats components. Their structure informed the result summary and filter treatment, while their visual styling was not copied.

## Implemented tokens

| Role | Value | Use |
| --- | --- | --- |
| Brand | `#A860B9` | accent and focus states |
| Deep lavender | `#864D94` | navigation icons and input focus |
| Iris | `#8A2BB2` / `#5B1A86` | primary action and hover |
| Ink | `#192839` | page title and strong text |
| Body | `#545454` | explanatory copy |
| Surface | `#FFFFFF` / `#FAFAFA` | cards and page background |
| Border | `#E5E7EB` / `#D1D5DB` | cards and input fields |
| Success | `#266242` on pale green | valid state |
| Error | `#A33035` on pale red | invalid state |
| Warning | `#825116` on pale amber | review state |

Geist is self-hosted in `src/geist.woff2`. Monospace text is reserved for identifiers, segment labels and compact metadata.

## UI decisions

- The input is the first task surface and accepts one identifier per line.
- The sentence-case heading names the bulk task. The format guide follows the results on desktop and mobile.
- Wide screens use a comparison table with visible column headings. Smaller screens use expanded cards with native disclosure controls.
- Summary counts expose the state of a batch before a reviewer opens individual rows.
- CIN and LLPIN badges make mixed batches understandable at a glance.
- Copy is available per normalized identifier for practical registry workflows.
- The footer states that the tool is an independent recruitment submission and unofficial.

## Open design limits

The current application does not include live MCA lookup, authentication, saved batches or company search. Those are outside the static assignment scope. Visual fidelity is based on accessible FileSure evidence and token files. Some homepage states behind the site's browser challenge could not be inspected directly.
