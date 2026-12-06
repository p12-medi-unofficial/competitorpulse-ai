"use client";

import { ChevronRight, Link2, Terminal } from "lucide-react";

const PRESETS = ["olostep.com", "linear.app", "supabase.com", "vercel.com"];

interface CommandInputProps {
  url: string;
  setUrl: (v: string) => void;
  userContext: string;
  setUserContext: (v: string) => void;
  onAnalyze: () => void;
  isRunning: boolean;
}

export function CommandInput({
  url,
  setUrl,
  userContext,
  setUserContext,
  onAnalyze,
  isRunning,
}: CommandInputProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  return (
    <section className="relative pt-32 pb-12 px-6">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <div className="absolute left-0 top-0 h-full w-12 flex items-center pl-4 pointer-events-none">
              <Terminal className="w-4 h-4 text-muted-foreground" />
            </div>
            <input
              id="target-url"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isRunning}
              placeholder="https://competitor.com"
              className="input pl-10 font-mono-display text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={isRunning}
                onClick={() => setUrl(preset)}
                className="btn-ghost text-xs px-3 py-1.5 border border-hairline text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50"
              >
                {preset}
              </button>
            ))}
          </div>

          <details className="group">
            <summary
              className="flex items-center justify-between cursor-pointer list-none text-[11px] font-mono-display text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors"
            >
              <span className="flex items-center gap-2">
                <Link2 className="w-3 h-3" />
                Your Product Context (for tailored counter-strategy)
              </span>
              <span className="w-3 h-3">▾</span>
            </summary>
            <textarea
              id="user-context"
              value={userContext}
              onChange={(e) => setUserContext(e.target.value)}
              disabled={isRunning}
              rows={3}
              className="mt-3 w-full input resize-none font-mono-display text-xs placeholder:text-muted-foreground"
              placeholder="e.g. We are an open-source CI platform targeting dev teams..."
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setUserContext("Early-stage AI startup")}
                className="btn-ghost text-[9px] px-2 py-1.5 border border-hairline text-zinc-500 hover:bg-secondary hover:text-foreground disabled:opacity-50"
              >
                Early-stage AI startup
              </button>
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setUserContext("Open-source & self-hosted alternative")}
                className="btn-ghost text-[9px] px-2 py-1.5 border border-hairline text-zinc-500 hover:bg-secondary hover:text-foreground disabled:opacity-50"
              >
                Open-source &amp; self-hosted alternative
              </button>
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setUserContext("Affordable SMB tool")}
                className="btn-ghost text-[9px] px-2 py-1.5 border border-hairline text-zinc-500 hover:bg-secondary hover:text-foreground disabled:opacity-50"
              >
                Affordable SMB tool
              </button>
            </div>
          </details>

          <button
            type="submit"
            disabled={isRunning || !url.trim()}
            className="btn-primary w-full py-3 font-mono-display text-sm font-semibold tracking-wider uppercase disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isRunning ? (
              <>
                <span className="animate-spin"></span> ANALYZING…
              </>
            ) : (
              <>LAUNCH INTEL <ChevronRight className="w-4 h-4" /></>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
