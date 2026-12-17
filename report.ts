/*
 * REPORT · what the client receives.
 * This module turns a Findings object into a clear, client‑friendly Markdown
 * document. The output starts with a verdict line, followed by a section of
 * key numbers (if any), and finally a list of evidence links that the client
 * can click to verify the data.
 */

export type Findings = {
  /** A short headline that summarises the recommendation or reply */
  title: string;
  /** Bullet points that explain the reasoning */
  points: string[];
  /** Evidence strings that can be turned into links or shown verbatim */
  evidence: string[];
  /** Optional raw data that might be useful for debugging */
  data?: unknown;
};

/**
 * Render a Findings object to Markdown.
 *
 * The format is:
 *   1. A verdict line: `## Verdict: <title>`
 *   2. A `Numbers` section if any points contain numeric values.
 *   3. A `Evidence` section with each evidence string on its own line.
 *   4. The original points as a bullet list.
 */
export function render(f: Findings): string {
  const lines: string[] = [];

  // 1. Verdict
  lines.push(`## Verdict: ${f.title}`);
  lines.push('');

  // 2. Numbers section – extract any numeric values from points
  const numberPoints = f.points.filter(p => /\d/.test(p));
  if (numberPoints.length) {
    lines.push('### Numbers');
    lines.push('');
    numberPoints.forEach(p => lines.push(`- ${p}`));
    lines.push('');
  }

  // 3. Evidence section
  if (f.evidence.length) {
    lines.push('### Evidence');
    lines.push('');
    f.evidence.forEach(e => lines.push(`- ${e}`));
    lines.push('');
  }

  // 4. Points
  if (f.points.length) {
    lines.push('### Reasoning');
    lines.push('');
    f.points.forEach(p => lines.push(`- ${p}`));
    lines.push('');
  }

  return lines.join('\n');
}
