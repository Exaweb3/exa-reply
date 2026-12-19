/*
 * EXA Reply smoke tests — run with: npm test
 * These tests do not require Elyra credentials or external APIs.
 */
import { run } from "./method.js";

async function main() {
  const cases = [
    {
      name: "Product launch",
      input: JSON.stringify({ postText: "We just launched our new onchain analytics dashboard!" }),
      expected: "3 suggestions",
    },
    {
      name: "Market discussion",
      input: JSON.stringify({ postText: "Bitcoin and the crypto market are looking uncertain today." }),
      expected: "3 suggestions",
    },
    {
      name: "Question",
      input: JSON.stringify({ postText: "What do you think matters most when building in Web3?" }),
      expected: "3 suggestions",
    },
  ];

  for (const testCase of cases) {
    const result = await run(testCase.input);
    if (!result.includes(testCase.expected) || !result.includes("1.") || !result.includes("3.")) {
      throw new Error(`Test failed: ${testCase.name}`);
    }
    console.log(`PASS: ${testCase.name}\n${result}\n`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
