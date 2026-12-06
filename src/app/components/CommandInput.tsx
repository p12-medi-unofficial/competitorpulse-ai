"use client";

import { ChevronRight, Link2, Terminal } from "lucide-react";

const PRESETS = [
  { key: "⌘1", value: "olostep.com" },
  { key: "⌘2", value: "linear.app" },
  { key: "⌘3", value: "supabase.com" },
  { key: "⌘4", value: "vercel.com" },
];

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
    <section className="relative z-10 px-6 pt-6 pb-12">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative group">
            <div className="absolute left-0 top-0 h-full w-12 flex items-center pl-4 pointer-events-none">
              <Terminal className="w-4 h-4 text-zinc-600 group-focus-within:text-signal-emerald transition-colors" />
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
              className="input-premium pl-10 font-mono-display text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map(({ key, value }) => (
              <button
                key={value}
                type="button"
                disabled={isRunning}
                onClick={() => setUrl(value)}
                className="pill-chip disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="text-zinc-600">{key}</span>
                <span className="text-zinc-300">{value}</span>
              </button>
            ))}
          </div>

          <details className="group">
            <summary
              className="flex items-center justify-between cursor-pointer list-none text-[10px] font-mono-display font-bold text-zinc-500 uppercase tracking-wider hover:text-zinc-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Link2 className="w-3 h-3 text-zinc-600 group-hover:text-signal-emerald transition-colors" />
                Your Product Context
              </span>
              <span className="w-3 h-3 text-zinc-600">▾</span>
            </summary>
            <textarea
              id="user-context"
              value={userContext}
              onChange={(e) => setUserContext(e.target.value)}
              disabled={isRunning}
              rows={3}
              className="mt-2 w-full input-premium resize-none font-mono-display text-[10px] placeholder:text-zinc-500"
              placeholder="e.g. We are an open-source CI platform targeting dev teams..."
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setUserContext("Early-stage AI startup")}
                className="pill-chip text-[9px] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Early-stage AI startup
              </button>
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setUserContext("Open-source & self-hosted alternative")}
                className="pill-chip text-[9px] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Open-source &amp; self-hosted alternative
              </button>
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setUserContext("Affordable SMB tool")}
                className="pill-chip text-[9px] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Affordable SMB tool
              </button>
            </div>
          </details>

          <button
            type="submit"
            disabled={isRunning || !url.trim()}
            className="btn-emerald w-full py-3.5 font-mono-display text-xs font-bold tracking-wider uppercase disabled:opacity-40 disabled:shadow-none flex items-center justify-center gap-2"
          >
            {isRunning ? (
              <>
                <span className="animate-spin"></span> ANALYZING…
              </>
            ) : (
              <>LAUNCH INTEL <ChevronRight className="w-3 h-3" /></>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
