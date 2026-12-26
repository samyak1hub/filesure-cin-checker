import { useRef, useState } from "react";
import {
  Layers3,
  BookOpen,
  ArrowUpRight,
  Braces,
  Files,
  ArrowRight,
  ShieldCheck,
  List,
  FileText,
  Building2,
  Fingerprint,
  LockKeyhole,
  RotateCcw,
} from "lucide-react";
import { batch } from "./validate";
import { sample } from "./reference";
import { Results } from "./Results";
import type { Row } from "./types";
function Reference() {
  const [tab, setTab] = useState<"CIN" | "LLPIN">("CIN");
  const cin = tab === "CIN";
  return (
    <aside id="guide" aria-label="Format reference">
      <div className="guide-top">
        <BookOpen size={18} /> FORMAT REFERENCE
      </div>
      <div className="switch">
        {(["CIN", "LLPIN"] as const).map((v) => (
          <button key={v} onClick={() => setTab(v)} aria-pressed={tab === v}>
            {v}
          </button>
        ))}
      </div>
      <div className="specimen">
        <div className="spec-title">
          <Fingerprint size={28} />
          <span>IDENTIFIER SPECIMEN</span>
        </div>
        <code>{cin ? "U62013MH2023PTC411571" : "AAA-1111"}</code>
        <div className="bars" aria-hidden="true" />
        <small>{cin ? "21 CHARACTERS" : "8 CHARACTERS"}</small>
      </div>
      <div className="guide-body">
        <h3>
          {cin ? "Corporate Identity Number" : "LLP Identification Number"}
        </h3>
        <ul>
          {(cin
            ? [
                ["U", "Listing"],
                ["62013", "Industry"],
                ["MH", "State"],
                ["2023", "Year"],
                ["PTC", "Classification"],
                ["411571", "Registration"],
              ]
            : [
                ["AAA", "Letter prefix"],
                ["-", "Separator"],
                ["1111", "Numeric suffix"],
              ]
          ).map(([v, k]) => (
            <li key={k}>
              <code>{v}</code>
              {k}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
export function App() {
  const [input, setInput] = useState(""),
    [rows, setRows] = useState<Row[]>([]),
    [version, setVersion] = useState(0),
    [notice, setNotice] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const count = input.split(/\r\n|\n|\r/).filter((v) => v.trim()).length;
  function change(v: string) {
    setInput(v);
    setRows([]);
    setNotice("");
    setVersion((n) => n + 1);
  }
  function check() {
    const next = batch(input);
    setRows(next);
    setVersion((n) => n + 1);
    setNotice(
      next.length
        ? next.length +
            " identifiers checked. " +
            next.filter((r) => r.status === "Valid").length +
            " valid."
        : "Enter at least one identifier.",
    );
    if (!next.length) area.current?.focus();
    if (next.length) {
      requestAnimationFrame(() =>
        document.getElementById("results")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      );
    }
  }
  function useSuggestion(row: Row) {
    if (!row.suggested) return;
    const lines = input.split(/\r\n|\r|\n/);
    lines[row.line - 1] = row.suggested;
    change(lines.join("\n"));
    area.current?.focus();
  }
  return (
    <>
      <a href="#identifiers" className="skip">
        Skip to input
      </a>
      <header>
        <div className="wrap nav">
          <a className="brand" href="#">
            <Layers3 size={27} />
            Registry Desk
          </a>
          <a href="#guide" className="nav-link">
            <BookOpen size={16} /> Format guide
          </a>
        </div>
      </header>
      <main className="wrap">
        <div className="intro">
          <div className="kicker">
            <span /> CORPORATE REGISTRY TOOLS
          </div>
          <h1>
            CIN &amp; LLPIN Checker<span>.</span>
          </h1>
          <p>
            Validate Indian company and LLP identifiers in bulk and decode their
            details.
          </p>
        </div>
        <div className="workspace">
          <section className="editor">
            <div className="editor-title">
              <div className="heading">
                <span className="tile">
                  <Braces size={20} />
                </span>
                <h2>Identifier input</h2>
              </div>
              <button
                className="sample"
                onClick={() => {
                  change(sample);
                  area.current?.focus();
                }}
              >
                <Files size={15} />
                Load sample
              </button>
            </div>
            <label htmlFor="identifiers">
              Enter one CIN or LLPIN per line.
            </label>
            <div className="input-shell">
              <textarea
                id="identifiers"
                ref={area}
                spellCheck={false}
                autoCapitalize="characters"
                value={input}
                onChange={(e) => change(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    check();
                  }
                }}
                placeholder={
                  "U62013MH2023PTC411571\nAAA-1111\nL17110MH1973PLC019786"
                }
              />
              <div className="input-meta">
                <span>
                  <List size={14} />
                  {count} {count === 1 ? "identifier" : "identifiers"}
                </span>
                <span>Plain text</span>
              </div>
            </div>
            <div className="actions">
              <button className="primary" onClick={check}>
                Check identifiers <ArrowRight size={17} />
              </button>
              <button
                className="text-button"
                disabled={!input}
                onClick={() => {
                  change("");
                  area.current?.focus();
                }}
              >
                <RotateCcw size={14} />
                Clear
              </button>
              {!count && notice && <span className="empty-notice">{notice}</span>}
            </div>
            <div className="privacy">
              <LockKeyhole size={14} />
              Your identifiers stay in this browser.
            </div>
          </section>
        </div>
        <div className="sr-only" role="status">
          {notice}
        </div>
        <Results key={version} rows={rows} onUseSuggestion={useSuggestion} />
        <Reference />
        <div className="scope">
          <ShieldCheck size={21} />
          <p>
            <strong>Structural validation only.</strong> Confirm registration
            and current status in{" "}
            <a href="https://www.mca.gov.in/">
              MCA master data <ArrowUpRight size={13} />
            </a>
            .
          </p>
        </div>
      </main>
      <footer>
        <div className="wrap">
          <span>
            <Building2 size={15} />
            Independent FileSure recruitment submission
          </span>
          <span>
            <FileText size={14} />
            Unofficial tool
          </span>
        </div>
      </footer>
    </>
  );
}
