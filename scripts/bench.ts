import { batch } from "../src/validate";
import { cpus } from "node:os";
console.log(process.version, cpus()[0].model);
for (const size of [1000, 10000]) {
  const input = Array.from({ length: size }, (_, i) =>
    i % 2
      ? "AAA-" + String(i).padStart(4, "0")
      : "U62013MH2023PTC" + String(i).padStart(6, "0"),
  ).join("\n");
  for (let i = 0; i < 5; i++) batch(input);
  const times = Array.from({ length: 25 }, () => {
    const start = performance.now();
    const rows = batch(input);
    const elapsed = performance.now() - start;
    if (rows.length !== size || rows.some((r) => r.status !== "Valid"))
      throw Error("Invalid benchmark fixture");
    return elapsed;
  }).sort((a, b) => a - b);
  console.log(
    size,
    "rows: median",
    times[12].toFixed(2),
    "ms; p95",
    times[23].toFixed(2),
    "ms",
  );
}
