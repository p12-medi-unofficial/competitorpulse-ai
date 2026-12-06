"use client";

import { useState, useCallback } from "react";
import { Header } from "./components/Header";
import { CommandInput } from "./components/CommandInput";
import { TelemetryFeed } from "./components/TelemetryFeed";
import { Battlecard } from "./components/Battlecard";
import { ExportBar } from "./components/ExportBar";

interface BattlecardData {
  companyName: string;
  domain: string;
  tagline: string;
  targetAudience: string;
  marketPosition: string;
  threatScore: number;
  crawledSources: string[];
  pricingIntelligence: {
    model: string;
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

interface AnalyzeResponse {
  success: boolean;
  targetUrl: string;
  crawledPages: Array<{
    name: string;
    url: string;
    success: boolean;
    error?: string;
    markdown?: string;
  }>;
  crawlStats?: {
    totalChars: number;
    pages: Array<{ label: string; url: string; chars: number; preview: string }>;
  };
  battlecard: BattlecardData;
}

export default function Page() {
  const [url, setUrl] = useState("");
  const [userContext, setUserContext] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [battlecard, setBattlecard] = useState<BattlecardData | null>(null);
  const [crawlStats, setCrawlStats] = useState<{
    totalChars: number;
    pages: Array<{ label: string; url: string; chars: number; preview: string }>;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const analyze = useCallback(async () => {
    if (!url.trim()) return;

    setIsRunning(true);
    setStatus("running");
    setCurrentStepIndex(0);
    setError(null);
    setErrorDetail(null);
    setBattlecard(null);
    setCrawlStats(null);

    try {
      // Step 1: dispatch crawlers
      setCurrentStepIndex(1);
      await new Promise((r) => setTimeout(r, 600));

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUrl: url, userProductContext: userContext || undefined }),
      });

      // Step 2: extracting
      setCurrentStepIndex(2);
      await new Promise((r) => setTimeout(r, 400));

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setErrorDetail(err.detail || null);
        throw new Error(err.error || `Analysis failed (${res.status})`);
      }

      // Step 3: synthesizing
      setCurrentStepIndex(3);
      await new Promise((r) => setTimeout(r, 600));

      const data: AnalyzeResponse = await res.json();
      setBattlecard(data.battlecard);
      if (data.crawlStats) setCrawlStats(data.crawlStats);
      setStatus("done");
    } catch (err: unknown) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsRunning(false);
    }
  }, [url, userContext]);

  const handleLoadScan = useCallback((scan: { targetUrl: string; companyName: string }) => {
    setUrl(scan.targetUrl);
    // Company name prefill isn't stored fully; we keep URL and re-run on analyze if needed
  }, []);

  const handleDownload = useCallback(() => {
    if (!battlecard) return;
    const md = generateMarkdown(battlecard);
    const blob = new Blob([md], { type: "text/markdown" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `battlecard-${battlecard.domain.replace(/[^a-z0-9]/gi, "-")}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(href);
  }, [battlecard]);

  const handleCopy = useCallback(() => {
    if (!battlecard) return;
    const md = generateMarkdown(battlecard);
    navigator.clipboard.writeText(md).then(() => {
      // Toast handled via ExportBar internally if we wired it; here we just rely on copy
    });
  }, [battlecard]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="relative">
        {/* Subtle grid texture overlay */}
        <div className="fixed inset-0 pointer-events-none bg-grid-pattern z-0" />

        <CommandInput
          url={url}
          setUrl={setUrl}
          userContext={userContext}
          setUserContext={setUserContext}
          onAnalyze={analyze}
          isRunning={isRunning}
        />

        <TelemetryFeed
          status={status}
          currentStepIndex={currentStepIndex}
        />

        {error && (
          <div className="max-w-4xl mx-auto px-6 mb-4">
            <div className="card p-4 border-destructive/20">
              <div className="flex items-start gap-3">
                <AlertIcon className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-mono-display text-destructive font-bold">Analysis Error</p>
                  <p className="text-xs text-muted-foreground mt-1">{error}</p>
                  {errorDetail && (
                    <p className="text-xs text-zinc-400 font-mono-display mt-1">{errorDetail}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {battlecard && (
          <>
            <Battlecard
              data={battlecard}
              crawlStats={crawlStats}
              onCopyMarkdown={handleCopy}
              onDownloadMarkdown={handleDownload}
            />
            <ExportBar
              targetUrl={url}
              companyName={battlecard.companyName}
              onDownload={handleDownload}
              onCopy={handleCopy}
              onLoadScan={handleLoadScan}
            />
          </>
        )}

        {!battlecard && status === "idle" && (
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded border border-hairline bg-card mb-6">
              <div className="font-mono-display text-xs font-bold text-muted-foreground">▶</div>
            </div>
            <h3 className="text-lg font-bold tracking-tight mb-3">Ready to analyze a competitor.</h3>
            <p className="text-muted-foreground text-sm max-w-lg mx-auto">
              Enter a competitor URL above to launch the autonomous research pipeline — Olostep crawling +
              OpenRouter strategic synthesis — and receive a complete GTM battlecard.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function generateMarkdown(b: BattlecardData): string {
  const tiers = b.pricingIntelligence.tiers
    .map((t) => `- **${t.name}** — ${t.price}: ${t.highlight}`)
    .join("\n");
  const strengths = b.coreStrengths.map((s) => `- ${s}`).join("\n");
  const gaps = b.exploitableGaps.map((s) => `- ${s}`).join("\n");

  return `# Competitor Battlecard — ${b.companyName}

**Domain:** ${b.domain}  
**Tagline:** ${b.tagline}  
**Target Audience:** ${b.targetAudience}  
**Market Position:** ${b.marketPosition}  
**Threat Score:** ${b.threatScore}/100  
**Crawled Sources:** ${b.crawledSources.join(", ")}

## Pricing Intelligence (${b.pricingIntelligence.model})

${tiers}

## Core Strengths

${strengths}

## Exploitable Product Gaps

${gaps}

## GTM Playbook

### Positioning Wedge
${b.gtmPlaybook.positioningWedge}

### Killer Feature to Build
${b.gtmPlaybook.killerFeatureToBuild}

### Cold Outreach Pitch
${b.gtmPlaybook.coldOutreachPitch}

---
*Generated by CompetitorPulse AI — Cloudflare Pages Edge Runtime*
`;
}
