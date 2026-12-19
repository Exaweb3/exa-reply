/*
 * EXA Reply — deterministic, context-aware X reply drafting.
 * Accepts plain post text or JSON: {"postText":"...","author":"...","style":"casual"}
 * No API key, external data, or unsupported live facts are required.
 */

type Input = { postText: string; author?: string; style?: string };

function parseInput(request: string): Input {
  const raw = request.trim();
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    const postText = String(value.postText ?? value.text ?? value.post ?? "").trim();
    if (postText) {
      return {
        postText,
        author: typeof value.author === "string" ? value.author.replace(/^@/, "").trim() : undefined,
        style: typeof value.style === "string" ? value.style.trim().toLowerCase() : undefined,
      };
    }
  } catch {
    // Plain text is also a supported input.
  }

  const match = raw.match(/(?:reply to (?:this )?(?:tweet|post)\s*:\s*)([\s\S]+)/i);
  let postText = (match?.[1] ?? raw).trim();
  postText = postText.replace(/^["“']|["”']$/g, "").trim();
  return { postText };
}

function has(text: string, pattern: RegExp): boolean {
  return pattern.test(text);
}

function createSuggestions(post: string, style?: string): string[] {
  const t = post.toLowerCase();
  const casual = style === "casual" || style === "friendly";
  const concise = style === "concise" || style === "short";

  if (has(t, /\?\s*$|\bwhat do you think\b|\bany thoughts\b|\bhow do you/)) {
    return [
      "The key is looking at the bigger picture, not just one moment.",
      "Good question. I think the details and long-term impact matter most here.",
      "Curious to hear other perspectives on this too.",
    ];
  }
  if (has(t, /\b(build|launched|launching|shipped|release|released|live now|introducing)\b/)) {
    return [
      "Great to see this moving from idea to execution. Looking forward to what comes next.",
      "Strong progress. The real value will come from how people use it.",
      "Nice milestone. Keep building and improving.",
    ];
  }
  if (has(t, /\b(thank you|thanks|grateful|appreciate|blessed)\b/)) {
    return [
      "Appreciate the kind words. Wishing you more good things ahead.",
      "Grateful for the support. It really means a lot.",
      "Always good to recognize the people who make the journey better.",
    ];
  }
  if (has(t, /\b(loss|lost|down|disappointed|rough|hard|difficult|failure|failed|red market)\b/)) {
    return [
      "Not every chapter is easy, but there’s always something to learn from it.",
      "The tough moments are part of the journey. Keep your perspective.",
      "Hope things turn around soon. One step at a time.",
    ];
  }
  if (has(t, /\b(bitcoin|btc|ethereum|eth|solana|sol|crypto|token|market|chart|trading|defi|web3)\b/)) {
    return [
      "Interesting perspective. Execution and long-term consistency will matter most.",
      "The market keeps reminding us to stay patient and think beyond the short term.",
      "A lot can change quickly in this space. Always worth doing your own research.",
    ];
  }
  if (has(t, /\b(friend|friendship|together|community|support|people)\b/)) {
    return [
      "The right people make the journey so much better.",
      "Real support like this is always worth appreciating.",
      "Good people make even the ordinary moments special.",
    ];
  }
  if (has(t, /\b( gm\b|good morning|good night|gn\b|new day|another day)\b/)) {
    return [
      "Wishing you a calm and productive day ahead.",
      "Hope today brings a few good surprises your way.",
      "One day at a time. Keep moving forward.",
    ];
  }

  const prefix = concise ? "Well said." : casual ? "I like this perspective." : "This is a thoughtful point.";
  return [
    prefix + " Consistency is what makes the difference over time.",
    "There’s a useful reminder here. The small details matter.",
    "Agreed that this deserves more attention. Curious to see what comes next.",
  ];
}

export async function run(request: string): Promise<string> {
  if (!request.trim()) {
    return "Please provide the X post text. You can send plain text or JSON with a `postText` field.";
  }

  const input = parseInput(request);
  if (!input.postText) {
    return "I couldn't find the post text. Please provide the post in a `postText` field or after “Reply to this post:”.";
  }

  const suggestions = createSuggestions(input.postText, input.style);
  const authorLine = input.author ? `\nAuthor: @${input.author}\n` : "\n";

  return [
    "## EXA Reply — 3 suggestions",
    authorLine,
    ...suggestions.map((reply, index) => `${index + 1}. ${reply}`),
    "",
    "_Drafts are based only on the supplied post. Review before publishing._",
  ].join("\n");
}
