"use client";

import Link from "next/link";

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 sticky top-0 border-b border-zinc-800/80 bg-[#09090B]/90 backdrop-blur-md">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md border border-hairline bg-card flex items-center justify-center font-mono-display text-xs font-bold tracking-wider text-terminal">
            CP
          </div>
          <div>
            <div className="font-bold text-sm tracking-tight">CompetitorPulse</div>
            <div className="text-[10px] text-muted-foreground tracking-widest uppercase">INTEL</div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-hairline bg-card/50 text-[10px] font-mono-display text-muted-foreground uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-signal-emerald animate-pulse"></span>
            OLOSTEP + OPENROUTER EDGE
          </span>
          <Link
            href="https://github.com/p12-medi-unofficial/competitorpulse-ai"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost text-xs px-3 py-1.5 border border-hairline text-muted-foreground hover:text-foreground hover:border-muted-foreground"
          >
            Source on GitHub
          </Link>
        </div>
      </div>
    </header>
  );
}
