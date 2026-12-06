"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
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
  const [startTime, setStartTime] = useState<number | null>(null);
  const [battlecard, setBattlecard] = useState<BattlecardData | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning && startTime === null) {
      setStartTime(Date.now());
    }
    if (!isRunning && startTime !== null) {
      setStartTime(null);
    }
  }, [isRunning, startTime]);

  useEffect(() => {
    if (!startTime) return;
    timerRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [startTime]);

  const analyze = useCallback(async () => {
    if (!url.trim()) return;

    setIsRunning(true);
    setStatus("running");
    setCurrentStepIndex(0);
    setError(null);
    setErrorDetail(null);
    setBattlecard(null);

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
        const err = await safeJson(res);
        setErrorDetail((err?.detail as string | undefined) || null);
        throw new Error((err?.error as string | undefined) || `Analysis failed (${res.status})`);
      }

      // Step 3: synthesizing
      setCurrentStepIndex(3);
      await new Promise((r) => setTimeout(r, 600));

      const data = (await safeJson(res)) as unknown as AnalyzeResponse;
      if (!data || !data.battlecard) {
        throw new Error("Invalid response from server");
      }
      setBattlecard(data.battlecard);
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
    navigator.clipboard.writeText(md);
  }, [battlecard]);

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <Header />

      <main className="relative z-10">
        <Hero />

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
          elapsed={elapsed}
        />

        {error && (
          <div className="max-w-4xl mx-auto px-6 mb-6">
            <div className="card-glass-simple p-5 border-rose-500/20">
              <div className="flex items-start gap-3">
                <AlertIcon className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-mono-display font-bold text-rose-400">Analysis Error</p>
                  <p className="text-xs text-zinc-400 font-mono-display mt-1">{error}</p>
                  {errorDetail && (
                    <p className="text-xs text-zinc-500 font-mono-display mt-1">{errorDetail}</p>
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
          <div className="max-w-2xl mx-auto px-6 py-24 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl border border-white/[0.10] bg-[#0A0A0C] mb-6">
              <div className="font-mono-display text-xs font-bold text-zinc-500">▶</div>
            </div>
            <h3 className="text-xl font-bold tracking-tight text-zinc-100 mb-4">
              Ready to analyze a competitor.
            </h3>
            <p className="text-zinc-400 text-sm max-w-lg mx-auto leading-relaxed">
              Enter a competitor URL above to launch the autonomous research
              pipeline — Olostep edge crawling + OpenRouter strategic synthesis
              — and receive a complete GTM battlecard.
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

/**
 * Safely parse JSON from a Response, returning null if the body is not
 * valid JSON (e.g. plain-text "Internal Server Error"). Never throws.
 */
async function safeJson(res: Response): Promise<Record<string, unknown> | null> {
  const text = await res.text().catch(() => "");
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
}
