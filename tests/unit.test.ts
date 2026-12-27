import { describe, it, expect } from "vitest";
import { batch, validate } from "../src/validate";
import { classes, states } from "../src/reference";
const cin = "U62013MH2023PTC411571";
const check = (s: string) => validate(s, 1, 2026);
describe("reference codes", () => {
  it.each(Object.entries(classes))("%s classification", (k, label) =>
    expect(check(cin.replace("PTC", k)).fields.Classification).toBe(
      label + " (" + k + ")",
    ),
  );
  it.each(Object.entries(states))("%s jurisdiction", (k, label) =>
    expect(check(cin.replace("MH", k)).fields.State).toBe(
      label + " (" + k + ")",
    ),
  );
});
it("decodes fields including leading zeros", () =>
  expect(check("L00123DD1999PLC000001").fields).toEqual({
    Listing: "Listed",
    State: "Daman and Diu (DD)",
    Classification: "Public limited company (PLC)",
    "Industry code": "00123",
    "Registration number": "000001",
    "Incorporation year": "1999",
  }));
it.each([
  [1, "X"],
  [3, "A"],
  [8, "2"],
  [12, "O"],
  [14, "1"],
  [19, " "],
] as const)("identifies position %i", (pos, c) =>
  expect(
    check(cin.slice(0, pos - 1) + c + cin.slice(pos)).findings[0].start,
  ).toBe(pos),
);
it.each([
  ["AA1-1234", 3],
  ["AAA_1234", 4],
  ["AAA-１２３４", 5],
  ["AAA-123", 8],
  ["AAA-12345", 9],
  ["AßA-1234", 2],
  [cin.slice(0, -1), 21],
  [cin + "1", 22],
] as const)("locates malformed %s", (s, pos) => {
  expect(check(s).status).toBe("Invalid");
  expect(check(s).findings[0].start).toBe(pos);
});
it.each(["0000", "0920", "1023", "1849", "2027"])("rejects year %s", (y) => {
  const row = check(cin.replace("2023", y));
  expect(row.status).toBe("Invalid");
  expect(row.findings).toHaveLength(1);
  expect(row.findings[0]).toMatchObject({
    start: 9,
    end: 12,
    message: "Incorporation year must be between 1850 and 2026.",
  });
});
it.each(["1850", "2026"])("accepts boundary year %s", (y) => {
  const row = check(cin.replace("2023", y));
  expect(row.status).toBe("Valid");
  expect(row.fields["Incorporation year"]).toBe(y);
});
it.each([
  ["MH", "ZZ", 7],
  ["PTC", "XYZ", 13],
] as const)("reports unsupported code %s", (from, to, pos) => {
  const r = check(cin.replace(from, to));
  expect(r.status).toBe("Review");
  expect(r.findings[0].start).toBe(pos);
});
it("normalizes only ASCII case and outer space, preserving order and original lines", () => {
  const rows = batch("  aaa-0001  \r\n\n" + cin + "\rAAA-0001");
  expect(rows.map((r) => [r.line, r.kind, r.status, r.duplicate])).toEqual([
    [1, "LLPIN", "Valid", undefined],
    [3, "CIN", "Valid", undefined],
    [4, "LLPIN", "Valid", 1],
  ]);
  expect(rows[0].original).toBe("  aaa-0001  ");
  expect(rows[0].fields).toEqual({});
});
it("ignores whitespace-only input", () => expect(batch("\t\n  ")).toEqual([]));
it("handles 10,000 lines", () => {
  const rows = batch(Array(10000).fill(cin).join("\n"));
  expect(rows).toHaveLength(10000);
  expect(rows[9999].duplicate).toBe(1);
});
it("classifies a short malformed CIN as a company attempt", () => {
  expect(check("U62013MH").kind).toBe("CIN");
});
it.each([
  ["U62013 MH2023PTC411571", "U62013MH2023PTC411571"],
  ["U62013MH2023PTC411571,", "U62013MH2023PTC411571"],
  ['"U62013MH2023PTC411571"', "U62013MH2023PTC411571"],
  ["U62013MH2023PTC411571\t", "U62013MH2023PTC411571"],
] as const)("reports one pasted-format root cause for %s", (input, suggestion) => {
  const row = check(input);
  expect(row.status).toBe("Invalid");
  expect(row.findings).toHaveLength(1);
  expect(row.suggested).toBe(suggestion);
});
it("suggests the LLPIN hyphen without changing the input", () => {
  const row = check("AAA1234");
  expect(row.status).toBe("Invalid");
  expect(row.findings).toHaveLength(1);
  expect(row.findings[0].message).toContain("Missing the hyphen");
  expect(row.suggested).toBe("AAA-1234");
});

it.each([
  ["X6X013M120A3PT14415Z1", 1, "Listing indicator"],
  ["X".repeat(5000), 22, "Extra characters"],
  ["U62013ZZ1023PTC411571", 9, "Incorporation year"],
] as const)("reports one actionable error for %s at position %i", (input, position, message) => {
  const row = check(input);
  expect(row.status).toBe("Invalid");
  expect(row.findings).toHaveLength(1);
  expect(row.findings[0].start).toBe(position);
  expect(row.findings[0].message).toContain(message);
});

it("reports the first unsupported code when the format otherwise passes", () => {
  const row = check("U62013ZZ2023XYZ411571");
  expect(row.status).toBe("Review");
  expect(row.findings).toHaveLength(1);
  expect(row.findings[0].start).toBe(7);
});

it.each([
  ["AAA-1234\tBBB-2345", 9],
  ['\t"AAA-1234"\t\t"BBB-2345"\t', 12],
  [cin + "\tNotes", 22],
] as const)("keeps populated tab-separated cells separate in %s", (input, position) => {
  const row = check(input);
  expect(row.status).toBe("Invalid");
  expect(row.findings).toHaveLength(1);
  expect(row.findings[0]).toMatchObject({
    start: position,
    message: "Tab separates populated cells. Paste one identifier per line.",
  });
  expect(row.suggested).toBeUndefined();
});
