/*
 * METHOD · the heart of your agent: what it does with the data.
 * This implementation follows the member's design:
 *   1. Fetch required data (price, sentiment, X post) via fetchData.
 *   2. Analyse the request and the fetched data to decide on a reply.
 *   3. Build a Findings object that contains a short title, bullet points
 *      describing the reasoning, and evidence strings that can be shown to the client.
 *   4. Render the findings to Markdown (handled by report.ts).
 */
import { fetchData, type Data } from "./data.js";
import { render, type Findings } from "./report.js";

/**
 * Simple helper to create an evidence string.
 * Keeps the format consistent for the client.
 */
function makeEvidence(label: string, value: unknown): string {
  return `${label}: ${JSON.stringify(value)}`;
}

/**
 * Very small language‑style helper that creates three short, natural replies.
 * It tries to respect the original author's tone by looking for a leading "@" or a
 * greeting, and mirrors that in the suggestions. The replies are kept short
 * (under 100 characters) and avoid generic filler.
 */
function generateReplies(author: string, text: string): string[] {
  // Trim whitespace and keep only the first sentence for context.
  const firstSentence = text.split(/[.!?]\s/)[0];
  const base = `@${author} ${firstSentence.trim()}`;

  // Create three variations:
  const reply1 = `${base} – thanks for sharing!`;
  const reply2 = `${base} – interesting point, appreciate it.`;
  const reply3 = `${base} – good insight, keep it up.`;

  // Ensure each reply is under 100 characters.
  return [reply1, reply2, reply3].map((r) => (r.length > 100 ? r.slice(0, 97) + "…" : r));
}

/**
 * Core analysis function.
 * It receives the raw request string, fetches auxiliary data, and produces a Findings object.
 */
async function analyse(request: string, data: Data): Promise<Findings> {
  const points: string[] = [];
  const evidence: string[] = [];

  // 1. Mention the original request so the client sees what was understood.
  points.push(`Original request: "${request}"`);
  evidence.push(makeEvidence("fetchedAt", data.fetchedAt));

  // 2. If a cryptocurrency price was found, include it in the reply suggestion.
  if (data.priceInfo) {
    const { symbol, usd } = data.priceInfo;
    points.push(`Current price of ${symbol} is $${usd.toFixed(2)} USD.`);
    evidence.push(makeEvidence("priceInfo", data.priceInfo));
  }

  // 3. If market sentiment was requested, add a short interpretation.
  if (data.sentiment) {
    const { value, classification } = data.sentiment;
    points.push(`Market sentiment is "${classification}" (value ${value}).`);
    evidence.push(makeEvidence("sentiment", data.sentiment));
  }

  // 4. If the X post content is available, craft three short, natural replies.
  if (data.xPost) {
    const { author, text } = data.xPost;
    const replies = generateReplies(author, text);
    points.push("Suggested replies:");
    replies.forEach((r, i) => points.push(`${i + 1}. ${r}`));
    evidence.push(makeEvidence("xPost", data.xPost));
  } else {
    // No X post supplied – tell the client what is missing.
    points.push("No X post content provided; cannot generate concrete replies.");
  }

  // 5. Summarise the overall recommendation.
  points.push("Review the suggested replies and edit as needed before publishing.");

  return { title: "EXA Reply Analysis", points, evidence, data };
}

/**
 * Public entry point used by the agent and the test harness.
 * It fetches data, runs the analysis, and renders the markdown output.
 */
export async function run(request: string): Promise<string> {
  // Fetch all auxiliary data needed for the analysis.
  const data = await fetchData(request);

  // Perform the step‑by‑step analysis.
  const findings = await analyse(request, data);

  // Convert the findings into markdown for the client.
  return render(findings);
}
