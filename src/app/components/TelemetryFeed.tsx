"use client";

const STEPS = [
  { id: "crawl", label: "Dispatching Olostep edge crawlers…", detail: "Homepage • Pricing • About" },
  { id: "extract", label: "Extracting pricing tiers & moat signals…", detail: "Parsing markdown from crawled sources" },
  { id: "synthesize", label: "Synthesizing GTM battlecard via OpenRouter…", detail: "LLM strategic synthesis in progress" },
];

interface TelemetryFeedProps {
  status: "idle" | "running" | "done" | "error";
  currentStepIndex: number;
  elapsed: number;
}

export function TelemetryFeed({
  status,
  currentStepIndex,
  elapsed,
}: TelemetryFeedProps) {
  if (status === "idle") {
    return (
      <div className="px-6 pb-8 z-10">
        <div className="max-w-4xl mx-auto flex items-center gap-2 text-[10px] font-mono-display text-zinc-500">
          <span className="w-2 h-2 rounded-full bg-zinc-800"></span>
          System ready. Enter a competitor URL to launch analysis.
        </div>
      </div>
    );
  }

  const progress = ((currentStepIndex + 1) / STEPS.length) * 100;
  const elapsedDisplay = `${Math.floor(elapsed / 60)
    .toString()
    .padStart(2, "0")}.${(elapsed % 60).toString().padStart(2, "0")}s`;

  return (
    <div className="px-6 pb-8 z-10">
      <div className="max-w-4xl mx-auto">
        {/* Terminal window frame */}
        <div className="terminal-window mb-6">
          <div className="terminal-titlebar">
            <div className="window-controls">
              <div className="window-dot bg-rose-500/80" />
              <div className="window-dot bg-amber-500/80" />
              <div className="window-dot bg-emerald-500/80" />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-signal-emerald animate-pulse" />
              <span className="text-[9px] font-mono-display text-zinc-400">
                agent-telemetry.local
              </span>
            </div>
            <div className="text-[9px] font-mono-display text-zinc-500">{elapsedDisplay}</div>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-signal-emerald shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse" />
              <span className="text-[9px] font-mono-display font-bold text-signal-emerald uppercase tracking-wider">
                Agent Telemetry — Live
              </span>
            </div>

            <div className="relative pl-8">
              <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-zinc-800" />
              {STEPS.map((step, i) => {
                const isDone = i < currentStepIndex;
                const isActive = i === currentStepIndex && status === "running";
                return (
                  <div
                    key={step.id}
                    className={`mb-5 pl-4 relative group ${isActive ? "scan-line" : ""}`}
                  >
                    <div className="absolute -left-[20px] top-1 w-3 h-3 rounded-full border border-zinc-600 flex items-center justify-center">
                      {isDone ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-signal-emerald" />
                      ) : isActive ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-signal-emerald shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                      )}
                    </div>
                    <div className="flex items-baseline gap-2 min-h-[20px]">
                      <span
                        className={`font-mono-display text-[9px] font-bold leading-none ${
                          isDone || isActive ? "text-signal-emerald" : "text-zinc-600"
                        }`}
                      >
                        [{String(i + 1).padStart(2, "0")}]
                      </span>
                      <span
                        className={`text-[10px] font-medium ${
                          isDone || isActive ? "text-zinc-100" : "text-zinc-500"
                        }`}
                      >
                        {step.label}
                      </span>
                      {isDone && (
                        <span className="ml-1.5 text-[9px] text-zinc-600">done</span>
                      )}
                    </div>
                    {isActive && (
                      <span className="block mt-1 text-[9px] font-mono-display text-zinc-500">
                        {step.detail}
                      </span>
                    )}
                    {isActive && (
                      <div className="mt-2 h-1 w-full bg-zinc-800/50 rounded overflow-hidden">
                        <div
                          className="h-full bg-signal-emerald shadow-[0_0_10px_rgba(16,185,129,0.6)] animate-pulse"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {status === "done" && (
          <div className="flex items-center gap-2 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-signal-emerald" />
            <span className="text-[10px] font-mono-display font-bold text-signal-emerald uppercase tracking-wider">
              Intel Ready
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
