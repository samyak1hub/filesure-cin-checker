import { useState } from "react";
import {
  ListChecks,
  ScanLine,
  Download,
  Copy,
  ChevronDown,
  CircleCheck,
  CircleAlert,
  CircleHelp,
} from "lucide-react";
import type { Row } from "./types";
export function exportCsv(rows: Row[]) {
  const keys = [
    "Listing",
    "State",
    "Incorporation year",
    "Classification",
    "Industry code",
    "Registration number",
  ];
  const records = [
    [
      "Line",
      "Original",
      "Normalized",
      "Format",
      "Status",
      "Duplicate of line",
      ...keys,
      "Findings",
    ],
    ...rows.map((r) => [
      r.line,
      r.original,
      r.id,
      r.kind,
      r.status,
      r.duplicate ?? "",
      ...keys.map((k) => r.fields[k] ?? ""),
      r.findings
        .map((f) => f.start + "–" + f.end + " " + f.message)
        .join(" | "),
    ]),
  ];
  const csv = records
    .map((row) =>
      row
        .map((v) => {
          const s = String(v);
          return (
            '"' +
            (/^\s*[=+@-]|^[\t\r\n]/.test(s) ? "'" : "") +
            s.replaceAll('"', '""') +
            '"'
          );
        })
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "identifier-results.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const icons = { Valid: CircleCheck, Invalid: CircleAlert, Review: CircleHelp };
export function Results({ rows, onUseSuggestion }: { rows: Row[]; onUseSuggestion: (row: Row) => void }) {
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(0);
  const filters = ["All", "Valid", "Invalid", "Review", "Duplicates"];
  const subset = (f: string) =>
    rows.filter(
      (r) =>
        f === "All" || r.status === f || (f === "Duplicates" && r.duplicate),
    );
  const visible = subset(filter);
  const counts = {
    valid: rows.filter((r) => r.status === "Valid").length,
    invalid: rows.filter((r) => r.status === "Invalid").length,
    review: rows.filter((r) => r.status === "Review").length,
  };
  function copyIdentifier(id: string) {
    void navigator.clipboard?.writeText(id);
  }
  return (
    <section id="results" aria-labelledby="result-title">
      <div className="section-head">
        <div className="heading">
          <ListChecks />
          <h2 id="result-title">Validation results</h2>
          <span className="count">{rows.length}</span>
        </div>
        {rows.length > 0 && (
          <button className="text-button" onClick={() => exportCsv(visible)}>
            <Download size={16} />
            Export CSV
          </button>
        )}
      </div>
      {!rows.length ? (
        <div className="empty">
          <div className="empty-icon">
            <ScanLine size={26} />
          </div>
          <div>
            <strong>No results yet</strong>
            <p>Check a batch to see its decoded details here.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="result-summary" aria-label="Result summary">
            <div><strong>{rows.length}</strong><span>Checked</span></div>
            <div className="summary-valid"><strong>{counts.valid}</strong><span>Valid</span></div>
            <div className="summary-invalid"><strong>{counts.invalid}</strong><span>Invalid</span></div>
            <div className="summary-review"><strong>{counts.review}</strong><span>Review</span></div>
          </div>
          <div className="filters">
            {filters.map((f) => (
              <button
                aria-pressed={filter === f}
                onClick={() => {
                  setFilter(f);
                  setPage(0);
                }}
                key={f}
              >
                {f} {subset(f).length}
              </button>
            ))}
          </div>
          {!visible.length && <p className="empty">No matching identifiers.</p>}
          {visible.slice(page * 40, page * 40 + 40).map((r) => {
            const Icon = icons[r.status];
            return (
              <details className="result" key={r.line} open>
                <summary>
                  <small>Line {r.line}</small>
                  <code>{r.id}</code>
                  <span className="kind-badge">{r.kind}</span>
                  <span className={"status " + r.status}>
                    <Icon size={14} />
                    {r.status}
                  </span>
                  {r.duplicate && <small>Duplicate</small>}
                  <ChevronDown size={16} />
                </summary>
                <div className="detail">
                  <div className="detail-title"><strong>
                    {r.kind === "CIN"
                      ? "Company · CIN"
                      : "Limited liability partnership · LLPIN"}
                    {r.status === "Invalid" ? " format attempt" : ""}
                  </strong><button className="copy-id" onClick={(event) => { event.preventDefault(); copyIdentifier(r.id); }}><Copy size={14}/> Copy</button></div>
                  {r.original !== r.id && (
                    <p>
                      Original input{" "}
                      <code className="original">
                        {JSON.stringify(r.original)}
                      </code>
                    </p>
                  )}
                  {r.duplicate && (
                    <p>First occurrence on line {r.duplicate}.</p>
                  )}
                  <dl className="decoded-grid" aria-label="Decoded identifier fields">
                    <div><dt>Entity</dt><dd>{r.kind === "CIN" ? "Company" : "LLP"}</dd></div>
                    <div className="decoded-identifier">
                      <dt>Identifier</dt>
                      <dd><code>{r.id}</code></dd>
                    </div>
                    {["Listing", "State", "Incorporation year", "Classification", "Industry code", "Registration number"].map((key) => (
                      <div key={key}><dt>{key}</dt><dd>{r.kind === "CIN" ? (r.fields[key] ?? "Not decoded") : "Not encoded in LLPIN"}</dd></div>
                    ))}
                  </dl>
                  {r.findings.map((f, i) => (
                    <p key={i}>
                      <b>
                        Position {f.start}
                        {f.start !== f.end ? "–" + f.end : ""}
                      </b>{" "}
                      · {f.message}
                    </p>
                  ))}
                  {r.suggested && (
                    <div className="suggestion"><span>Suggested fix: <code>{r.suggested}</code></span><button onClick={() => onUseSuggestion(r)}>Use suggested fix</button></div>
                  )}
                  {r.kind === "LLPIN" ? (
                    <p>
                      State, incorporation year, listing, industry and company
                      classification are not encoded. The full LLPIN identifies
                      the partnership.
                    </p>
                  ) : null}
                </div>
              </details>
            );
          })}
          {visible.length > 40 && (
            <div className="pager">
              <button disabled={!page} onClick={() => setPage(page - 1)}>
                Previous
              </button>{" "}
              Page {page + 1} of {Math.ceil(visible.length / 40)}{" "}
              <button
                disabled={(page + 1) * 40 >= visible.length}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
