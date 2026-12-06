"use client";

export function Hero() {
  return (
    <section className="relative z-10 px-6 pt-24 pb-8">
      <div className="max-w-4xl mx-auto text-center">
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-signal-emerald animate-pulse" />
          <span className="px-2.5 py-0.5 rounded-full border border-white/[0.10] bg-[#0A0A0C] text-[10px] font-mono-display font-bold text-zinc-300 uppercase tracking-widest">
            Autonomous Competitive Intelligence Agent
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
          <span className="block text-zinc-100">Replace a department, not a task.</span>
          <span className="block bg-gradient-to-r from-zinc-300 via-white to-zinc-300 bg-clip-text text-transparent">
            CompetitorPulse AI
          </span>
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl mx-auto leading-relaxed">
          Live competitive intelligence pipeline: Olostep edge crawling +
          OpenRouter strategic synthesis. Generate a complete GTM battlecard
          with threat score, pricing analysis, and counter-attack playbook —
          all on Cloudflare Pages Edge Runtime.
        </p>
      </div>
    </section>
  );
}
