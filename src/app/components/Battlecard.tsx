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
  onCopyMarkdown: () => void;
  onDownloadMarkdown: () => void;
}

function threatSeverity(score: number) {
  if (score >= 80) return { color: "text-signal-rose", ring: "text-signal-rose", label: "Critical" };
  if (score >= 60) return { color: "text-signal-amber", ring: "text-signal-amber", label: "Elevated" };
  return { color: "text-signal-emerald", ring: "text-signal-emerald", label: "Low" };
}

export function Battlecard({
  data,
  onCopyMarkdown,
  onDownloadMarkdown,
}: BattlecardProps) {
  const severity = threatSeverity(data.threatScore);
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${data.domain}&sz=64`;

  return (
    <div className="px-6 pb-20 z-10 relative">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100 mb-1">
              Battlecard — {data.companyName}
            </h2>
            <p className="text-[11px] font-mono-display text-zinc-500 uppercase tracking-wider">
              {data.domain} · {data.marketPosition}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onCopyMarkdown}
              className="btn-ghost-premium px-4 py-2.5 text-[10px] font-mono-display font-bold uppercase tracking-wider flex items-center gap-2"
            >
              <Copy className="w-3 h-3" /> Copy Markdown
            </button>
            <button
              onClick={onDownloadMarkdown}
              className="btn-ghost-premium px-4 py-2.5 text-[10px] font-mono-display font-bold uppercase tracking-wider flex items-center gap-2"
            >
              <ExternalLink className="w-3 h-3" /> Download .md
            </button>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Identity & Threat Index (span 4) */}
          <div className="lg:col-span-4 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            <div className="card-glass-simple p-6">
              {/* Favicon + Domain banner */}
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={faviconUrl}
                  alt=""
                  className="w-8 h-8 rounded border border-white/[0.10]"
                  loading="lazy"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement | null;
                    if (target) target.className = "hidden";
                  }}
                />
                <div className="flex flex-col">
                  <h2 className="text-xl font-bold tracking-tight text-zinc-100">
                    {data.companyName}
                  </h2>
                  <span className="text-[10px] font-mono-display text-zinc-500 uppercase tracking-wider">
                    {data.domain}
                  </span>
                </div>
              </div>

              <p className="text-sm text-zinc-300 italic leading-relaxed mb-5">
                &quot;{data.tagline}&quot;
              </p>

              {/* Market position + audience */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 rounded border border-white/[0.05] bg-[#0A0A0C]/50">
                  <p className="text-[9px] font-mono-display text-zinc-500 uppercase tracking-wider mb-1">
                    Audience
                  </p>
                  <p className="text-sm text-zinc-200 font-mono-display">{data.targetAudience}</p>
                </div>
                <div className="p-3 rounded border border-white/[0.05] bg-[#0A0A0C]/50">
                  <p className="text-[9px] font-mono-display text-zinc-500 uppercase tracking-wider mb-1">
                    Position
                  </p>
                  <span className={`text-sm font-bold font-mono-display text-zinc-100 ${severity.color}`}>
                    {data.marketPosition}
                  </span>
                </div>
              </div>

              {/* Crawled sources */}
              <div className="mb-5">
                <p className="text-[9px] font-mono-display font-bold text-zinc-500 uppercase tracking-wider mb-2">
                  Crawled Sources
                </p>
                <div className="flex flex-wrap gap-2">
                  {data.crawledSources.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded border border-white/[0.10] bg-[#0A0A0C] text-[10px] font-mono-display font-bold text-zinc-400"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Threat Gauge */}
              <div className="pt-5 border-t border-white/[0.08]">
                <ThreatMeter score={data.threatScore} />
              </div>
            </div>
          </div>

          {/* Pricing Intelligence (span 4) */}
          <div className="lg:col-span-4 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <div className="card-glass-simple p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-[10px] font-mono-display font-bold text-zinc-500 uppercase tracking-wider">
                  Pricing Intelligence
                </h3>
                <span className={`text-[9px] font-mono-display font-bold uppercase tracking-wider ${severity.color}`}>
                  {data.pricingIntelligence.model}
                </span>
              </div>

              <div className="space-y-3">
                {data.pricingIntelligence.tiers.map((tier, i) => {
                  const isHighlighted = i === 1 || i === data.pricingIntelligence.tiers.length - 1;
                  return (
                    <div
                      key={i}
                      className={`p-4 rounded-xl border transition-all duration-300 ${isHighlighted ? "border-emerald-500/40 bg-emerald-500/[0.03]" : "border-white/[0.08] bg-[#0A0A0C]/40"}`}
                    >
                      <div className="flex items-baseline gap-2 mb-3">
                        <span
                          className={`text-sm font-bold font-mono-display ${isHighlighted ? "text-signal-emerald" : "text-zinc-100"}`}
                        >
                          {tier.name}
                        </span>
                        <span className="text-2xl font-bold font-mono-display text-zinc-100 tabular-nums">
                          {tier.price}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500 font-mono-display leading-relaxed">
                        {tier.highlight}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Moat vs Vulnerability (span 4) */}
          <div className="lg:col-span-4 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
            <div className="grid grid-cols-2 gap-4">
              <div className="card-glass-simple p-5 border-emerald-500/10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded bg-emerald-500/[0.10] flex items-center justify-center">
                    <Check className="w-4 h-4 text-signal-emerald" />
                  </div>
                  <h3 className="text-[10px] font-mono-display font-bold text-signal-emerald uppercase tracking-wider">
                    Core Strengths
                  </h3>
                </div>
                <ul className="space-y-3">
                  {data.coreStrengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-100 font-mono-display text-xs leading-relaxed">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-signal-emerald/[0.15] mt-1 shrink-0 border border-emerald-500/[0.30]"
                      />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card-glass-simple p-5 border-amber-500/10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded bg-amber-500/[0.10] flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-signal-amber" />
                  </div>
                  <h3 className="text-[10px] font-mono-display font-bold text-signal-amber uppercase tracking-wider">
                    Exploitable Gaps
                  </h3>
                </div>
                <ul className="space-y-3">
                  {data.exploitableGaps.map((s, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-100 font-mono-display text-xs leading-relaxed">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-amber-500/[0.15] mt-1 shrink-0 border border-amber-500/[0.30]"
                      />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* GTM Playbook (full width) */}
          <div className="lg:col-span-12 animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
            <div className="card-glass-simple p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[10px] font-mono-display font-bold text-zinc-500 uppercase tracking-wider">
                  Counter-Attack GTM Playbook
                </h3>
                <span className="px-2.5 py-0.5 rounded border border-emerald-500/30 bg-emerald-500/[0.05] text-[9px] font-mono-display font-bold text-signal-emerald uppercase tracking-wider">
                  Battle-ready
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-[9px] font-mono-display font-bold text-zinc-500 uppercase tracking-wider mb-2">
                    Positioning Wedge
                  </p>
                  <p className="text-sm text-zinc-100 font-mono-display text-xs leading-relaxed">
                    {data.gtmPlaybook.positioningWedge}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-mono-display font-bold text-zinc-500 uppercase tracking-wider mb-2">
                    Killer Feature to Build
                  </p>
                  <p className="text-sm text-zinc-100 font-mono-display text-xs leading-relaxed">
                    {data.gtmPlaybook.killerFeatureToBuild}
                  </p>
                </div>
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-[9px] font-mono-display font-bold text-zinc-500 uppercase tracking-wider">
                      Cold Outreach Pitch
                    </p>
                    <button
                      onClick={onCopyMarkdown}
                      className="h-7 w-7 rounded border border-white/[0.10] bg-[#0A0A0C] flex items-center justify-center text-[9px] text-zinc-400 hover:text-signal-emerald hover:border-emerald-500/50 transition-colors"
                      title="Copy cold pitch"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="p-4 rounded border border-white/[0.08] bg-[#0A0A0C]/60">
                    <p className="text-sm text-zinc-100 font-mono-display text-xs leading-relaxed italic">
                      &quot;{data.gtmPlaybook.coldOutreachPitch}&quot;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
