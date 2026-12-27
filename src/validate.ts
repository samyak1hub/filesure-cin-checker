import { classes, states } from "./reference";
import type { Row, Finding } from "./types";

const earliestIncorporationYear = 1850;

export function validate(original: string, line: number, year: number): Row {
  const trimmed = original.trim();
  const id = trimmed.replace(/[a-z]/g, (c) => c.toUpperCase());
  const chars = Array.from(id);
  const cin = chars.length >= 16 || /^[LU][0-9]/.test(id);
  const length = cin ? 21 : 8;
  let finding: Finding | undefined;
  const fields: Record<string, string> = {};
  const issue = (start: number, end: number, message: string, review = false) => {
    if (!finding || (finding.review && !review)) {
      finding = { start, end, message, review };
    }
  };
  const internalTab = trimmed.indexOf("\t");
  if (internalTab !== -1) {
    const tabOffset = original.indexOf(trimmed) + internalTab;
    const position = Array.from(original.slice(0, tabOffset)).length + 1;
    issue(
      position,
      position,
      "Tab separates populated cells. Paste one identifier per line.",
    );
    return {
      original,
      id,
      line,
      kind: cin ? "CIN" : "LLPIN",
      status: "Invalid",
      fields,
      findings: finding ? [finding] : [],
    };
  }
  const contamination = original.match(/[\t,"']/);
  const internalSpace = id.search(/\s/);
  if (contamination || internalSpace >= 0) {
    const character = contamination?.[0] ?? "space";
    const suggested = id.replace(/[\t,"']/g, "").replace(/\s+/g, "");
    const position = contamination?.index ?? internalSpace;
    issue(
      position + 1,
      position + 1,
      character === "space"
        ? "Contains a space. Identifiers cannot contain internal spaces."
        : `Contains ${character === "\t" ? "a tab" : `“${character}”`}. Remove the pasted formatting character.`,
    );
    return {
      original,
      id,
      line,
      kind: suggested.length >= 16 || /^[LU][0-9]/.test(suggested) ? "CIN" : "LLPIN",
      status: "Invalid",
      fields,
      findings: finding ? [finding] : [],
      suggested,
    };
  }
  if (/^[A-Z]{3}[0-9]{4}$/.test(id)) {
    const suggested = `${id.slice(0, 3)}-${id.slice(3)}`;
    issue(4, 4, "Missing the hyphen separator after the three-letter prefix.");
    return {
      original,
      id,
      line,
      kind: "LLPIN",
      status: "Invalid",
      fields,
      findings: finding ? [finding] : [],
      suggested,
    };
  }
  if (chars.length < length)
    issue(
      chars.length + 1,
      length,
      `Missing characters. Expected ${length}, received ${chars.length}.`,
    );
  if (chars.length > length)
    issue(
      length + 1,
      chars.length,
      `Extra characters after position ${length}.`,
    );
  function segment(
    start: number,
    end: number,
    pattern: RegExp,
    label: string,
    expect: string,
  ) {
    const part = chars.slice(start - 1, end);
    let valid = part.length === end - start + 1;
    part.forEach((c, i) => {
      if (!pattern.test(c)) {
        issue(
          start + i,
          start + i,
          `${label} requires ${expect}. Found ${JSON.stringify(c)}.`,
        );
        valid = false;
      }
    });
    return valid ? part.join("") : undefined;
  }
  function mapped(
    code: string | undefined,
    map: Record<string, string>,
    start: number,
    label: string,
  ) {
    if (!code) return;
    if (Object.hasOwn(map, code)) fields[label] = map[code] + " (" + code + ")";
    else
      issue(
        start,
        start + code.length - 1,
        `Unrecognised ${label.toLowerCase()} code “${code}”. Check MCA master data.`,
        true,
      );
  }
  if (cin) {
    const listing = segment(1, 1, /[LU]/, "Listing indicator", "L or U");
    if (listing) fields.Listing = listing === "L" ? "Listed" : "Unlisted";
    const industry = segment(2, 6, /[0-9]/, "Industry code", "a digit");
    if (industry) fields["Industry code"] = industry;
    mapped(segment(7, 8, /[A-Z]/, "State", "a letter"), states, 7, "State");
    const y = segment(9, 12, /[0-9]/, "Year", "a digit");
    if (y && (+y < earliestIncorporationYear || +y > year))
      issue(
        9,
        12,
        `Incorporation year must be between ${earliestIncorporationYear} and ${year}.`,
      );
    else if (y) fields["Incorporation year"] = y;
    mapped(
      segment(13, 15, /[A-Z]/, "Classification", "a letter"),
      classes,
      13,
      "Classification",
    );
    const reg = segment(16, 21, /[0-9]/, "Registration number", "a digit");
    if (reg) fields["Registration number"] = reg;
  } else {
    segment(1, 3, /[A-Z]/, "LLPIN prefix", "a letter");
    segment(4, 4, /-/, "Separator", "a hyphen (-)");
    segment(5, 8, /[0-9]/, "LLPIN suffix", "a digit");
  }
  const status = finding ? (finding.review ? "Review" : "Invalid") : "Valid";
  return {
    original,
    id,
    line,
    kind: cin ? "CIN" : "LLPIN",
    status,
    fields,
    findings: finding ? [finding] : [],
  };
}
export function batch(input: string, year = new Date().getFullYear()): Row[] {
  const seen = new Map<string, number>();
  const results: Row[] = [];
  input.split(/\r\n|\r|\n/).forEach((original, index) => {
    if (!original.trim()) return;
    const row = validate(original, index + 1, year);
    row.duplicate = seen.get(row.id);
    if (!row.duplicate) seen.set(row.id, row.line);
    results.push(row);
  });
  return results;
}
