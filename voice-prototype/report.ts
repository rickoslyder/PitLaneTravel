export type LiveEntry = {
  question: string;
  answer: string;
  results: string[];
  failure?: string;
};

export function liveEntry(entry: LiveEntry, secrets: string[]) {
  const block = (value: string) =>
    (value || "(none)")
      .split("\n")
      .map((line) => `    ${line}`)
      .join("\n");
  const sections = [
    `## ${entry.failure ? "FAIL" : "PASS"} — ${entry.question}`,
    ...(entry.failure ? [`Reason — ${entry.failure}`] : []),
    "Reply",
    block(entry.answer),
    "Lookup outputs",
    ...(entry.results.length ? entry.results.map(block) : [block("")]),
  ];
  let report = sections.join("\n\n");
  for (const secret of secrets) {
    if (secret) report = report.replaceAll(secret, "[redacted]");
  }
  return report
    .replace(/(?:proxy-)?authorization\s*:[^\r\n]*/gi, "[redacted]")
    .replace(/\bbearer\s+\S+|\b(?:ek|sk)-fish-\S+/gi, "[redacted]");
}
