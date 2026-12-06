# CompetitorPulse AI 💻

**Autonomous competitor research & GTM battlecard generator — Cloudflare Pages Edge Runtime.**

> Track: Agents / Automation — "Replace a department, not a task"

CompetitorPulse AI is a zero-compromise, open-source web application that replaces the competitive-intelligence department. Enter a competitor URL and an optional product context, and the app autonomously:

1. **Crawls** the competitor's homepage, pricing, and about pages in parallel via the [Olostep](https://olostep.com) API.
2. **Synthesizes** a full GTM battlecard (identity, threat score, pricing intelligence, moat vs. vulnerabilities, and a counter-attack playbook) via [OpenRouter](https://openrouter.ai) LLMs.
3. **Renders** an executive-intelligence terminal UI with bento-grid battlecard, live agent telemetry, threat-score meter, and one-click export.

Everything runs on the **Cloudflare Pages Edge Runtime** using strictly Web-Standard APIs (`fetch`, `Request`, `Response`, `URL`, `Promise.allSettled`) — no Node.js-only modules.

---

## Stack

- **Framework:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Icons:** `lucide-react`
- **Fonts:** `Plus Jakarta Sans` (UI), `JetBrains Mono` (terminal data)
- **Adapter:** `@cloudflare/next-on-pages`
- **Runtime:** Cloudflare Pages Edge (`export const runtime = 'edge'`)
- **APIs:** Olostep (crawl) + OpenRouter (synthesis)

---

## Project Structure

```
src/
  app/
    layout.tsx            # Root layout + Google fonts
    page.tsx              # Main page (command input, telemetry, battlecard, export)
    globals.css           # Obsidian design system
    api/
      analyze/
        route.ts          # Edge API: POST /api/analyze (Olostep crawl + OpenRouter synthesis)
  components/
    Header.tsx            # Top header with wordmark + status pill
    CommandInput.tsx      # URL bar, preset chips, product context field
    TelemetryFeed.tsx     # Live agent telemetry terminal steps
    Battlecard.tsx        # Bento-grid battlecard dashboard
    ThreatMeter.tsx       # SVG circular threat-score meter
    ExportBar.tsx         # Markdown export + localStorage recent scans
.env.example              # Example environment variables (copy to .env.local)
.gitignore                # Excludes .env.local, node_modules, .next, etc.
next.config.mjs           # images.unoptimized: true for Cloudflare Pages
package.json              # includes pages:build script
README.md
```

---

## Security

API keys are read **only** inside the Edge API route (`src/app/api/analyze/route.ts`) from `process.env.OLOSTEP_API_KEY` and `process.env.OPENROUTER_API_KEY`. Keys are never hardcoded and never exposed to the browser.

- `.env.example` — placeholder values (committed)
- `.env.local` — your real keys (gitignored, never committed)

---

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and insert your real `OLOSTEP_API_KEY` and `OPENROUTER_API_KEY`.

3. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open <http://localhost:3000>.

4. **Run lint**

   ```bash
   npm run lint
   ```

---

## Build Verification

```bash
npm run build
```

This verifies zero TypeScript or Next.js compilation errors.

---

## Cloudflare Pages Deployment

### Option A: Connect via Cloudflare Dashboard (recommended)

1. Push this repository to GitHub.
2. In Cloudflare Pages, click **"Create a project"** → **"Connect to Git"**.
3. Select your `CompetitorPulse AI` repository.
4. Configure the build settings:
   - **Framework preset:** Next.js
   - **Build command:** `npm run pages:build`
   - **Build output directory:** (leave default / let the adapter handle it)
   - **Node version:** 18 or 20
5. Add environment variables under **Settings → Environment variables** (Production):
   - `OLOSTEP_API_KEY`
   - `OPENROUTER_API_KEY`
6. Click **Save and Deploy**.

### Option B: Wrangler CLI

```bash
# Build for Cloudflare Pages
npm run pages:build

# Deploy
npx wrangler pages deploy .vr --project-name competitorpulse-ai
```

### Required `package.json` scripts

```json
"pages:build": "npx @cloudflare/next-on-pages"
```

### Required `next.config.mjs`

```js
export default {
  images: { unoptimized: true },
};
```

### Required Edge route

`src/app/api/analyze/route.ts` includes:

```ts
export const runtime = "edge";
```

---

## API: POST /api/analyze

**Request body**

```json
{
  "targetUrl": "https://competitor.com",
  "userProductContext": "optional context for tailored counter-strategy"
}
```

**Response**

```json
{
  "success": true,
  "targetUrl": "https://competitor.com",
  "crawledPages": [
    { "name": "Homepage", "url": "...", "success": true },
    { "name": "Pricing", "url": "...", "success": true },
    { "name": "About", "url": "...", "success": false, "error": "..." }
  ],
  "battlecard": {
    "companyName": "...",
    "domain": "...",
    "tagline": "...",
    "targetAudience": "...",
    "marketPosition": "Market Leader | High-Growth Challenger | Niche Disruptor",
    "threatScore": 84,
    "crawledSources": ["Homepage", "Pricing"],
    "pricingIntelligence": {
      "model": "Freemium | Usage-Based | Tiered SaaS | Enterprise",
      "tiers": [{ "name": "...", "price": "...", "highlight": "..." }]
    },
    "coreStrengths": ["...", "...", "..."],
    "exploitableGaps": ["...", "...", "..."],
    "gtmPlaybook": {
      "positioningWedge": "...",
      "killerFeatureToBuild": "...",
      "coldOutreachPitch": "..."
    }
  }
}
```

The OpenRouter model uses `meta-llama/llama-3.3-70b-instruct:free` with automatic fallback to `google/gemini-2.0-flash-exp:free` or `openrouter/free` on rate-limit (429) errors.

---

## Design Principles

- **Anti-AI Slop:** Deep obsidian (`#09090B`) background, matte `#111113` cards, `1px` hairline borders (`#27272A`), subtle grid texture, zero generic gradients, zero emoji clutter.
- **Typography:** `Plus Jakarta Sans` for UI/headings; `JetBrains Mono` for URLs, pricing figures, threat scores, and terminal logs.
- **Interactive:** Live agent telemetry feed, preset competitor chips, expandable product-context field, circular threat-score meter, "Copy Cold Pitch" with toast confirmation, `.md` battlecard download, `localStorage` recent-scans switcher.

---

## License

MIT License

Copyright (c) 2026 CompetitorPulse AI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
