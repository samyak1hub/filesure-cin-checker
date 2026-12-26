export type Finding = {
  start: number;
  end: number;
  message: string;
  review?: boolean;
};
export type Row = {
  line: number;
  original: string;
  id: string;
  kind: "CIN" | "LLPIN";
  status: "Valid" | "Invalid" | "Review";
  duplicate?: number;
  findings: Finding[];
  fields: Record<string, string>;
  suggested?: string;
};
