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
const fields = [
  "Listing",
  "State",
  "Incorporation year",
  "Classification",
  "Industry code",
  "Registration number",
];
const comparisonFields = fields.slice(0, 4);

function fieldValue(row: Row, field: string) {
  return row.kind === "LLPIN"
    ? "Not encoded in LLPIN"
    : (row.fields[field] ?? "Not decoded");
}

export function exportCsv(rows: Row[]) {
  const records = [
    [
      "Line",
      "Original",
      "Normalized",
      "Format",
      "Status",
      "Duplicate of line",
      ...fields,
      "Findings",
    ],
    ...rows.map((r) => [
      r.line,
      r.original,
      r.id,
      r.kind,
      r.status,
      r.duplicate ?? "",
      ...fields.map((k) => r.fields[k] ?? ""),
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
function ResultStatus({ status }: { status: Row["status"] }) {
  const Icon = icons[status];
  return (
    <span className={"status " + status}>
      <Icon size={14} aria-hidden="true" />
      {status}
    </span>
  );
}

function ResultNotes({
  row,
  onUseSuggestion,
}: {
  row: Row;
  onUseSuggestion: (row: Row) => void;
}) {
  return (
    <>
      {row.original !== row.id && (
        <p>
          Original input{" "}
          <code className="original">{JSON.stringify(row.original)}</code>
        </p>
      )}
      {row.duplicate && <p>First occurrence on line {row.duplicate}.</p>}
      {row.findings.map(({ start, end, message }) => (
        <p key={start}>
          <b>
            Position {start}
            {start !== end ? "–" + end : ""}
          </b>{" "}
          · {message}
        </p>
      ))}
      {row.suggested && (
        <div className="suggestion">
          <span>
            Suggested fix: <code>{row.suggested}</code>
          </span>
          <button onClick={() => onUseSuggestion(row)}>
            Use suggested fix
          </button>
        </div>
      )}
    </>
  );
}

function CopyIdentifier({ id }: { id: string }) {
  return (
    <button
      className="copy-id"
      onClick={() => void navigator.clipboard?.writeText(id)}
    >
      <Copy size={14} aria-hidden="true" /> Copy
    </button>
  );
}

export function Results({
  rows,
  onUseSuggestion,
}: {
  rows: Row[];
  onUseSuggestion: (row: Row) => void;
}) {
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(0);
  const filters = ["All", "Valid", "Invalid", "Review", "Duplicates"];
  const subset = (f: string) =>
    rows.filter(
      (r) =>
        f === "All" || r.status === f || (f === "Duplicates" && r.duplicate),
    );
  const visible = subset(filter);
  const pageRows = visible.slice(page * 40, page * 40 + 40);
  const counts = {
    valid: rows.filter((r) => r.status === "Valid").length,
    invalid: rows.filter((r) => r.status === "Invalid").length,
    review: rows.filter((r) => r.status === "Review").length,
  };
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
            <div>
              <strong>{rows.length}</strong>
              <span>Checked</span>
            </div>
            <div className="summary-valid">
              <strong>{counts.valid}</strong>
              <span>Valid</span>
            </div>
            <div className="summary-invalid">
              <strong>{counts.invalid}</strong>
              <span>Invalid</span>
            </div>
            <div className="summary-review">
              <strong>{counts.review}</strong>
              <span>Review</span>
            </div>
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
          {pageRows.length > 0 && (
            <div className="results-table">
              <table>
                <caption className="sr-only">
                  Decoded identifier results
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Identifier</th>
                    <th scope="col">Status</th>
                    <th scope="col">Entity</th>
                    <th scope="col">Listing</th>
                    <th scope="col">State</th>
                    <th scope="col">Year</th>
                    <th scope="col">Company type</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((r) => (
                    <tr className="result-row" key={r.line}>
                      <td>
                        <code className="table-identifier">{r.id}</code>
                        <div className="table-meta">
                          <small>Line {r.line}</small>
                          {r.duplicate && <small>Duplicate</small>}
                          <CopyIdentifier id={r.id} />
                        </div>
                        <ResultNotes
                          row={r}
                          onUseSuggestion={onUseSuggestion}
                        />
                      </td>
                      <td>
                        <ResultStatus status={r.status} />
                      </td>
                      <td>{r.kind === "CIN" ? "Company" : "LLP"}</td>
                      {comparisonFields.map((field) => (
                        <td key={field}>
                          {fieldValue(r, field)}
                          {field === "Classification" && r.kind === "CIN" && (
                            <div className="table-extra">
                              {r.fields["Industry code"] && (
                                <div>Industry {r.fields["Industry code"]}</div>
                              )}
                              {r.fields["Registration number"] && (
                                <div>
                                  Reg. {r.fields["Registration number"]}
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="results-cards">
            {pageRows.map((r) => (
              <details className="result" key={r.line} open>
                <summary>
                  <small>Line {r.line}</small>
                  <code>{r.id}</code>
                  <span className="kind-badge">{r.kind}</span>
                  <ResultStatus status={r.status} />
                  {r.duplicate && <small>Duplicate</small>}
                  <ChevronDown size={16} />
                </summary>
                <div className="detail">
                  <div className="detail-title">
                    <strong>
                      {r.kind === "CIN"
                        ? "Company · CIN"
                        : "Limited liability partnership · LLPIN"}
                      {r.status === "Invalid" ? " format attempt" : ""}
                    </strong>
                    <CopyIdentifier id={r.id} />
                  </div>
                  <ResultNotes row={r} onUseSuggestion={onUseSuggestion} />
                  <dl
                    className="decoded-grid"
                    aria-label="Decoded identifier fields"
                  >
                    <div>
                      <dt>Entity</dt>
                      <dd>{r.kind === "CIN" ? "Company" : "LLP"}</dd>
                    </div>
                    <div className="decoded-identifier">
                      <dt>Identifier</dt>
                      <dd>
                        <code>{r.id}</code>
                      </dd>
                    </div>
                    {fields.map((key) => (
                      <div key={key}>
                        <dt>{key}</dt>
                        <dd>{fieldValue(r, key)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </details>
            ))}
          </div>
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
