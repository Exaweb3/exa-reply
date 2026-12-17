/*
 * TEST · runs your method on a real example, without Elyra.
 * Run it with: npm test
 * This file now runs the agent logic on a few realistic X‑post reply requests.
 * The results are printed to the console so you can copy them into RESULTS.md.
 */
import { run } from "./method.js";

async function main() {
  const examples = [
    // 1. A user asks for a reply to a bullish tweet about BTC
    "Reply to this tweet: 'BTC is going to the moon! #crypto' with a short, friendly, non‑promotional comment.',
    // 2. A user wants a reply to a skeptical post about DeFi
    "Reply to this tweet: 'DeFi is just a scam. Why do people trust it?' with a concise, factual response that defends DeFi.',
    // 3. A user wants a reply that mentions current market sentiment
    "Reply to this tweet: 'What does the Fear & Greed index say about the market today?' with an informative reply including the index value.',
  ];

  for (const req of examples) {
    console.log("\n---\nRequest:\n", req);
    const result = await run(req);
    console.log("\nResult:\n", result);
  }
}

main().catch(err => console.error(err));
