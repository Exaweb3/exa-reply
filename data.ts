/*
 * DATA · where your agent's information comes from.
 * This implementation fetches live data needed to understand an X post and generate a reply.
 * It uses public APIs only: CoinGecko for price context, Fear & Greed index for market sentiment,
 * and a placeholder for the X post content (must be provided by the client or another integration).
 * Errors are caught and returned in a structured way so the method can decide how to proceed.
 */

export type Data = {
  /** The original request text from the client */
  request: string;
  /** Timestamp when the data was fetched */
  fetchedAt: string;
  /** Optional price information for a cryptocurrency mentioned in the request */
  priceInfo?: { symbol: string; usd: number };
  /** Optional market sentiment from the Fear & Greed index */
  sentiment?: { value: number; classification: string };
  /** The X post content that the client wants to reply to */
  xPost?: { id: string; author: string; text: string; createdAt: string };
};

/**
 * Fetches required data for the given request.
 * The request may contain a cryptocurrency symbol (e.g., "BTC") that we enrich with price data.
 * It may also ask for market sentiment, which we obtain from the Fear & Greed index.
 * The actual X post content must be supplied by the client; if not present we throw a clear error.
 */
export async function fetchData(request: string): Promise<Data> {
  const result: Data = { request, fetchedAt: new Date().toISOString() };

  // Helper to safely fetch JSON and handle network errors
  async function safeFetch(url: string): Promise<any> {
    const resp = await fetch(url);
    if (!resp.ok) {
      throw new Error(`Failed to fetch ${url}: ${resp.status} ${resp.statusText}`);
    }
    return resp.json();
  }

  // 1. Detect a cryptocurrency symbol in the request (simple regex for common symbols)
  const cryptoMatch = request.match(/\b(BTC|ETH|SOL|USDC|USDT)\b/i);
  if (cryptoMatch) {
    const symbol = cryptoMatch[0].toUpperCase();
    try {
      // CoinGecko expects ids like "bitcoin" for BTC
      const idMap: Record<string, string> = { BTC: "bitcoin", ETH: "ethereum", SOL: "solana", USDC: "usd-coin", USDT: "tether" };
      const id = idMap[symbol];
      if (id) {
        const priceData = await safeFetch(`https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`);
        const usd = priceData[id]?.usd;
        if (typeof usd === "number") {
          result.priceInfo = { symbol, usd };
        }
      }
    } catch (e) {
      console.error("Error fetching price data:", e);
    }
  }

  // 2. If the request asks for sentiment, fetch the Fear & Greed index (latest value)
  if (/sentiment|fear.*greed/i.test(request)) {
    try {
      const fng = await safeFetch("https://api.alternative.me/fng/?limit=1");
      const entry = fng?.data?.[0];
      if (entry) {
        result.sentiment = {
          value: Number(entry.value),
          classification: entry.value_classification,
        };
      }
    } catch (e) {
      console.error("Error fetching sentiment data:", e);
    }
  }

  // 3. X post content – must be supplied by the client in the request JSON format.
  // Expect the request to contain a JSON block like {"xPostId":"12345"}
  try {
    const parsed = JSON.parse(request);
    if (parsed.xPostId) {
      // Placeholder: in a real implementation you would call the X API with proper auth.
      // Here we throw to indicate the source is not configured.
      throw new Error("source not configured: X post content retrieval");
    }
  } catch (e) {
    // If parsing fails, we simply ignore – the request may be plain text.
    if (e instanceof SyntaxError) {
      // no JSON, continue silently
    } else {
      // rethrow for the placeholder case
      throw e;
    }
  }

  return result;
}
