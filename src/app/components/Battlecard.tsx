"use client";

import { Copy, Check, AlertTriangle, ExternalLink } from "lucide-react";
import { ThreatMeter } from "./ThreatMeter";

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

interface BattlecardProps {
  data: BattlecardData;
  crawlStats?: {
    totalChars: number;
    pages: Array<{ label: string; url: string; chars: number; preview: string }>;
  } | null;
  onCopyMarkdown: () => void;
  onDownloadMarkdown: () => void;
}

export function Battlecard({
  data,
  crawlStats,
  onCopyMarkdown,
  onDownloadMarkdown,
}: BattlecardProps) {
  return (
    <div className="px-6 pb-16">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Battlecard — {data.companyName}</h2>
            <p className="text-[11px] font-mono-display text-muted-foreground uppercase tracking-wider mt-1">
              {data.domain} · {data.marketPosition}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onCopyMarkdown}
              className="btn-ghost px-3 py-2 text-[11px] font-mono-display border border-hairline hover:bg-secondary flex items-center gap-2"
            >
              <Copy className="w-3 h-3" /> Copy Markdown
            </button>
            <button
              onClick={onDownloadMarkdown}
              className="btn-outline px-3 py-2 text-[11px] font-mono-display flex items-center gap-2"
            >
              <ExternalLink className="w-3 h-3" /> Download .md
            </button>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Identity & Threat Index (span 4) */}
          <div className="lg:col-span-4">
            <div className="card p-6">
              <div className="mb-4">
                <h3 className="text-[11px] font-mono-display text-muted-foreground uppercase tracking-wider mb-2">
                  Identity & Threat Index
                </h3>
                <h2 className="text-2xl font-bold tracking-tight">{data.companyName}</h2>
                <p className="mt-2 text-sm text-muted-foreground italic">&quot;{data.tagline}&quot;</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-[10px] font-mono-display text-muted-foreground uppercase">Audience</p>
                  <p className="text-sm text-foreground">{data.targetAudience}</p>
                </div>
                <div>
                  <p className="text-[10px] font-mono-display text-muted-foreground uppercase">Position</p>
                  <p className="text-sm text-foreground">{data.marketPosition}</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-[10px] font-mono-display text-muted-foreground uppercase mb-1">Crawled Sources</p>
                <div className="flex flex-wrap gap-2">
                  {data.crawledSources.map((s) => (
                    <span key={s} className="px-2 py-1 rounded border border-hairline bg-card/50 text-[10px] font-mono-display text-muted-foreground">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {crawlStats && crawlStats.pages.length > 0 && (
                <details className="mt-4 group">
                  <summary
                    className="flex items-center justify-between cursor-pointer list-none pt-3 border-t border-hairline text-[10px] font-mono-display text-muted-foreground uppercase tracking-wider hover:text-zinc-400 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-3 h-3 border border-zinc-700 rounded flex items-center justify-center text-[8px]">
                        ▭
                      </span>
                      Inspect Raw Olostep Scrape Data
                    </span>
                    <span className="w-3 h-3 text-zinc-600">▾</span>
                  </summary>
                  <div className="mt-3 space-y-3">
                    <p className="text-[10px] font-mono-display text-muted-foreground">
                      Total extracted: <span className="text-zinc-400">{crawlStats.totalChars.toLocaleString()}</span> characters
                    </p>
                    {crawlStats.pages.map((pg) => (
                      <div key={pg.label} className="p-3 rounded border border-zinc-800 bg-[#0a0a0c]">
                        <div className="flex items-baseline justify-between mb-2">
                          <span className="font-mono-display text-xs font-bold text-zinc-400">{pg.label}</span>
                          <span className="font-mono-display text-[9px] text-zinc-600">{pg.chars.toLocaleString()} chars</span>
                        </div>
                        <div className="font-mono-display text-[10px] text-zinc-300/70 leading-relaxed">
                          {pg.preview}{pg.chars > 600 ? "…" : ""}
                        </div>
                        <a
                          href={pg.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 block font-mono-display text-[9px] text-signal-emerald hover:text-signal-emerald/80 underline underline-offset-2"
                        >
                          View source: {pg.url}
                        </a>
                      </div>
                    ))}
                  </div>
                </details>
              )}

              <div className="pt-4 border-t border-hairline">
                <ThreatMeter score={data.threatScore} />
              </div>
            </div>
          </div>

          {/* Pricing Intelligence (span 4) */}
          <div className="lg:col-span-4">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[11px] font-mono-display text-muted-foreground uppercase tracking-wider">
                  Pricing Intelligence
                </h3>
                <span className="text-[10px] font-mono-display text-muted-foreground uppercase">
                  {data.pricingIntelligence.model}
                </span>
              </div>

              <div className="space-y-3">
                {data.pricingIntelligence.tiers.map((tier, i) => (
                  <div key={i} className="p-3 rounded border border-hairline bg-card/50">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="font-mono-display text-sm font-bold text-foreground">{tier.name}</span>
                      <span className="font-mono-display text-base font-bold text-terminal">{tier.price}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground font-mono-display">{tier.highlight}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Moat vs Vulnerability (span 4) */}
          <div className="lg:col-span-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Check className="w-4 h-4 text-signal-emerald" />
                  <h3 className="text-[11px] font-mono-display text-signal-emerald uppercase tracking-wider font-bold">
                    Core Strengths
                  </h3>
                </div>
                <ul className="space-y-3">
                  {data.coreStrengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-signal-emerald/20 mt-1.5 shrink-0"></span>
                      <span className="font-mono-display text-xs leading-snug">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-signal-amber" />
                  <h3 className="text-[11px] font-mono-display text-signal-amber uppercase tracking-wider font-bold">
                    Exploitable Gaps
                  </h3>
                </div>
                <ul className="space-y-3">
                  {data.exploitableGaps.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-signal-amber/20 mt-1.5 shrink-0"></span>
                      <span className="font-mono-display text-xs leading-snug">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* GTM Playbook (full width) */}
          <div className="lg:col-span-12">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[11px] font-mono-display text-muted-foreground uppercase tracking-wider font-bold">
                  Counter-Attack GTM Playbook
                </h3>
                <span className="px-2 py-1 rounded border border-hairline bg-card/50 text-[10px] font-mono-display text-signal-emerald uppercase tracking-wider">
                  Battle-ready
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-[10px] font-mono-display text-muted-foreground uppercase mb-2">Positioning Wedge</p>
                  <p className="text-sm text-foreground leading-relaxed font-mono-display text-xs">{data.gtmPlaybook.positioningWedge}</p>
                </div>
                <div>
                  <p className="text-[10px] font-mono-display text-muted-foreground uppercase mb-2">Killer Feature to Build</p>
                  <p className="text-sm text-foreground leading-relaxed font-mono-display text-xs">{data.gtmPlaybook.killerFeatureToBuild}</p>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] font-mono-display text-muted-foreground uppercase">
                      Cold Outreach Pitch
                    </p>
                    <button
                      onClick={onCopyMarkdown}
                      className="h-6 w-6 rounded border border-hairline bg-background flex items-center justify-center text-[9px] text-muted-foreground hover:text-signal-emerald hover:border-signal-emerald transition-colors"
                      title="Copy cold pitch"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed font-mono-display text-xs">{data.gtmPlaybook.coldOutreachPitch}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
