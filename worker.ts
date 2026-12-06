// CompetitorPulse AI — Native Cloudflare Worker API handler
// Handles POST /api/analyze and GET /api/analyze directly in Workers runtime.
// All other requests delegate to env.ASSETS (static assets).

const OLOSTEP_API_URL = "https://api.olostep.com/v1/scrapes";
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

const PRIMARY_MODEL = "meta-llama/llama-3.3-70b-instruct:free";
const FALLBACK_MODELS = [
  "google/gemini-2.0-flash-exp:free",
  "openrouter/free",
];

interface AnalyzeBody {
  targetUrl?: string;
  userProductContext?: string;
}

interface CrawledPage {
  name: string;
  url: string;
  success: boolean;
  markdown?: string;
  error?: string;
}

interface BattlecardSchema {
  companyName: string;
  domain: string;
  tagline: string;
  targetAudience: string;
  marketPosition:
    | "Market Leader"
    | "High-Growth Challenger"
    | "Niche Disruptor";
  threatScore: number;
  crawledSources: string[];
  pricingIntelligence: {
    model:
      | "Freemium"
      | "Usage-Based"
      | "Tiered SaaS"
      | "Enterprise";
    tiers: Array<{ name: string; price: string; highlight: string }>;
  };
  coreStrengths: string[];
  exploitableGaps: string[];
  gtmPlaybook: {
    positioningWedge: string;
    killerFeatureToBuild: string;
    coldOutreachPitch: string;
  };
}

interface Env {
  OLOSTEP_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

function normalizeTargetUrl(raw: string): { url: string; origin: string } | null {
  try {
    let input = raw.trim();
    if (!input) return null;
    if (!/^https?:\/\//i.test(input)) {
      input = `https://${input}`;
    }
    const parsed = new URL(input);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return { url: input, origin: `${parsed.protocol}//${parsed.host}` };
  } catch {
    return null;
  }
}

function extractMarkdownFromOlostep(body: unknown): string | null {
  const data = body as Record<string, unknown> | null;
  const result = data?.result as Record<string, unknown> | undefined;
  const md =
    (result?.markdown_content as string | undefined) ||
    (data?.markdown_content as string | undefined) ||
    (result?.text_content as string | undefined) ||
    (data?.text_content as string | undefined) ||
    (data?.content as string | undefined) ||
    "";
  if (typeof md === "string" && md.trim().length > 0) return md.trim();
  return null;
}

function labelForUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.replace(/\/$/, "");
    if (path === "" || path === "/") return "Homepage";
    if (/pricing/i.test(path)) return "Pricing";
    if (/about/i.test(path)) return "About";
    const last = path.split("/").pop() || path;
    return last.charAt(0).toUpperCase() + last.slice(1);
  } catch {
    return url;
  }
}

async function scrapeViaOlostep(url: string, apiKey: string): Promise<CrawledPage> {
  try {
    const res = await fetch(OLOSTEP_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url_to_scrape: url,
        formats: ["markdown"],
      }),
    });

    const responseText = await res.text();

    if (!res.ok) {
      console.error(`[Olostep] ${url} failed: HTTP ${res.status} ${responseText}`);
      return {
        name: labelForUrl(url),
        url,
        success: false,
        error: `HTTP ${res.status}${responseText ? ` | ${responseText}` : ""}`,
      };
    }

    let body: unknown;
    try {
      body = JSON.parse(responseText);
    } catch {
      body = null;
    }
    const markdown = extractMarkdownFromOlostep(body);

    if (!markdown) {
      console.error(`[Olostep] ${url} returned no parseable content`);
      return {
        name: labelForUrl(url),
        url,
        success: false,
        error: "No crawlable content returned",
      };
    }

    return { name: labelForUrl(url), url, success: true, markdown };
  } catch (err: unknown) {
    console.error(`[Olostep] ${url} threw:`, err);
    return {
      name: labelForUrl(url),
      url,
      success: false,
      error: err instanceof Error ? err.message : "Unknown scrape error",
    };
  }
}

function combineCrawledMarkdown(pages: CrawledPage[]): {
  combined: string;
  sources: string[];
} {
  const parts: string[] = [];
  const sources: string[] = [];

  for (const page of pages) {
    if (!page.success || !page.markdown) continue;
    sources.push(page.name);
    parts.push(`\n\n## Source: ${page.name} (${page.url})\n\n${page.markdown}`);
  }

  let combined = parts.join("").trim();
  const maxChars = 16000;
  if (combined.length > maxChars) {
    combined = combined.slice(0, maxChars).trim() + "\n\n[...truncated]";
  }

  return { combined, sources };
}

function stripCodeFences(raw: string): string {
  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  if (cleaned.startsWith("{") && cleaned.endsWith("}")) return cleaned;
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}

async function synthesizeBattlecard(
  combinedMarkdown: string,
  sources: string[],
  openRouterKey: string,
  userProductContext?: string,
): Promise<BattlecardSchema> {
  const contextBlock = userProductContext
    ? `\n\n## Your Product Context (for tailored counter-strategy)\n${userProductContext}`
    : "";

  const systemPrompt = `You are an elite competitive intelligence analyst. You receive crawled markdown from a competitor's homepage, pricing, and about pages. Output STRICTLY valid JSON matching this exact schema — no markdown code fences, no prose, no explanation:

{
  "companyName": "string",
  "domain": "string",
  "tagline": "string",
  "targetAudience": "string",
  "marketPosition": "Market Leader | High-Growth Challenger | Niche Disruptor",
  "threatScore": 84,
  "crawledSources": ["Homepage", "Pricing"],
  "pricingIntelligence": {
    "model": "Freemium | Usage-Based | Tiered SaaS | Enterprise",
    "tiers": [
      { "name": "string", "price": "string", "highlight": "string" }
    ]
  },
  "coreStrengths": ["string", "string", "string"],
  "exploitableGaps": ["string", "string", "string"],
  "gtmPlaybook": {
    "positioningWedge": "string",
    "killerFeatureToBuild": "string",
    "coldOutreachPitch": "string"
  }
}

Rules:
- threatScore is an integer 0-100 reflecting how threatening this competitor is.
- marketPosition must be exactly one of: Market Leader, High-Growth Challenger, Niche Disruptor.
- pricingIntelligence.model must be exactly one of: Freemium, Usage-Based, Tiered SaaS, Enterprise.
- coreStrengths and exploitableGaps must each contain exactly 3 strings.
- All strings must be concise, executive-grade, no fluff.
- crawledSources must list the page names that were successfully crawled.
- The coldOutreachPitch should incorporate the user's product context when provided.
- **CRITICAL for exploitableGaps:** Do NOT mention web scraping, crawling failures, missing pages, Olostep, or any technical data-collection issue. Every bullet in exploitableGaps must be a genuine product, pricing, UX, or market weakness of the competitor itself (e.g. "No free tier", "Expensive enterprise pricing", "Limited integrations").
${contextBlock}

Competitor crawled content:
${combinedMarkdown}`;

  const models = [PRIMARY_MODEL, ...FALLBACK_MODELS];
  let lastError: unknown = null;

  for (const model of models) {
    try {
      const res = await fetch(OPENROUTER_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openRouterKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://pages.dev",
          "X-Title": "CompetitorPulse AI",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: "Synthesize the competitor battlecard JSON now." },
          ],
          temperature: 0.3,
        }),
      });

      if (res.status === 429) {
        lastError = new Error(`Rate limited on model ${model}`);
        continue;
      }

      if (!res.ok) {
        lastError = new Error(`OpenRouter HTTP ${res.status} on model ${model}`);
        continue;
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const rawContent = data.choices?.[0]?.message?.content;

      if (!rawContent) {
        lastError = new Error(`Empty response from model ${model}`);
        continue;
      }

      const cleaned = stripCodeFences(rawContent);
      const parsed = JSON.parse(cleaned) as BattlecardSchema;

      if (
        typeof parsed.companyName === "string" &&
        typeof parsed.domain === "string" &&
        Array.isArray(parsed.coreStrengths) &&
        Array.isArray(parsed.exploitableGaps)
      ) {
        return parsed;
      }

      lastError = new Error(`Invalid schema from model ${model}`);
    } catch (err: unknown) {
      lastError = err;
    }
  }

  throw lastError || new Error("OpenRouter synthesis failed across all models");
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Health check
    if (pathname === "/api/analyze" && request.method === "GET") {
      return jsonResponse({
        status: "ok",
        hasOlostepKey: Boolean((env.OLOSTEP_API_KEY || "").replace(/\s+/g, "").trim()),
        hasOpenRouterKey: Boolean((env.OPENROUTER_API_KEY || "").replace(/\s+/g, "").trim()),
      });
    }

    // Analyze endpoint
    if (pathname === "/api/analyze" && request.method === "POST") {
      try {
        const oloKey = (env.OLOSTEP_API_KEY || "").replace(/\s+/g, "").trim();
        const orKey = (env.OPENROUTER_API_KEY || "").replace(/\s+/g, "").trim();

        if (!oloKey || !orKey) {
          return jsonResponse(
            { error: "Missing OLOSTEP_API_KEY or OPENROUTER_API_KEY environment variables" },
            500,
          );
        }

        let body: AnalyzeBody;
        try {
          body = (await request.json()) as AnalyzeBody;
        } catch {
          return jsonResponse({ error: "Invalid JSON body" }, 400);
        }

        const normalized = normalizeTargetUrl(body.targetUrl || "");
        if (!normalized) {
          return jsonResponse({ error: "Invalid targetUrl" }, 400);
        }

        const { url: targetUrl, origin } = normalized;

        // Phase 1: Multi-page live crawl via Olostep (parallel, Promise.allSettled)
        const crawlTargets = [
          { name: "Homepage", url: targetUrl },
          { name: "Pricing", url: `${origin}/pricing` },
          { name: "About", url: `${origin}/about` },
        ];

        const settled = await Promise.allSettled(
          crawlTargets.map(({ name, url }) =>
            scrapeViaOlostep(url, oloKey).then((page) => ({ ...page, name })),
          ),
        );

        const pages: CrawledPage[] = settled.map((result, index) => {
          if (result.status === "fulfilled") return result.value;
          return {
            name: crawlTargets[index].name,
            url: crawlTargets[index].url,
            success: false,
            error: result.reason instanceof Error ? result.reason.message : "Unknown error",
          };
        });

        const { combined, sources } = combineCrawledMarkdown(pages);

        const crawlStats = {
          totalChars: pages.reduce((acc, p) => acc + (p.markdown ? p.markdown.length : 0), 0),
          pages: pages.map((p) => ({
            label: p.name,
            url: p.url,
            chars: p.markdown ? p.markdown.length : 0,
            preview: p.markdown ? p.markdown.slice(0, 600).trim() : "",
          })),
        };

        const successfulPages = pages.filter((p) => p.success);
        if (successfulPages.length === 0) {
          return jsonResponse(
            {
              error: "Olostep crawl failed on all pages",
              detail: pages
                .map((p) => `${p.name}: ${p.error || "unknown error"}`)
                .join("; "),
              pages,
            },
            422,
          );
        }

        // Phase 2: Strategic synthesis via OpenRouter
        let battlecard: BattlecardSchema;
        try {
          battlecard = await synthesizeBattlecard(
            combined,
            sources,
            orKey,
            body.userProductContext,
          );
        } catch (err: unknown) {
          return jsonResponse(
            {
              error: "OpenRouter synthesis failed",
              detail: err instanceof Error ? err.message : String(err),
              pages,
            },
            502,
          );
        }

        battlecard.crawledSources = sources;
        battlecard.domain = new URL(targetUrl).hostname;

        return jsonResponse({
          success: true,
          targetUrl,
          crawledPages: pages,
          crawlStats,
          battlecard,
        });
      } catch (err: unknown) {
        return jsonResponse(
          {
            error: err instanceof Error ? err.message : "Unexpected Edge error",
            detail: String(err),
          },
          500,
        );
      }
    }

    // Delegate everything else (GET /, static assets) to the assets binding
    return env.ASSETS.fetch(request);
  },
};
