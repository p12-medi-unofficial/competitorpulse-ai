"use client";

const STEPS = [
  { id: "crawl", label: "Dispatching Olostep edge crawlers…", detail: "Homepage • Pricing • About" },
  { id: "extract", label: "Extracting pricing tiers & moat signals…", detail: "Parsing markdown from crawled sources" },
  { id: "synthesize", label: "Synthesizing GTM battlecard via OpenRouter…", detail: "LLM strategic synthesis in progress" },
];

interface TelemetryFeedProps {
  status: "idle" | "running" | "done" | "error";
  currentStepIndex: number;
}

export function TelemetryFeed({
  status,
  currentStepIndex,
}: TelemetryFeedProps) {
  if (status === "idle") {
    return (
      <div className="px-6 pb-12">
        <div className="max-w-4xl mx-auto flex items-center gap-2 text-[11px] font-mono-display text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-hairline"></span>
          System ready. Enter a competitor URL to launch analysis.
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pb-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-4 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-signal-emerald shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse" />
          <span className="text-[11px] font-mono-display text-signal-emerald">AGENT TELEMETRY — LIVE</span>
        </div>

        <div className="relative pl-8">
          <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-hairline" />
          {STEPS.map((step, i) => {
            const isDone = i < currentStepIndex;
            const isActive = i === currentStepIndex && status === "running";
            return (
              <div
                key={step.id}
                className={`mb-6 pl-4 relative group ${isActive ? "scan-line" : ""}`}
              >
                <div className="absolute -left-[20px] top-0 w-4 h-4 rounded-full border-2 flex items-center justify-center">
                  {isDone ? (
                    <>
                      <div className="w-2 h-2 rounded-full bg-signal-emerald" />
                      <svg className="w-[10px] h-[10px] text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                    </>
                  ) : isActive ? (
                    <div className="w-2 h-2 rounded-full bg-signal-emerald shadow-[0_0_10px_rgba(16,185,129,0.8)] animate-pulse" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-hairline" />
                  )}
                </div>
                <div className={`flex items-baseline gap-2 min-h-[24px]`}>
                  <span
                    className={`font-mono-display text-xs font-bold leading-none ${
                      isDone || isActive ? "text-signal-emerald" : "text-muted-foreground"
                    }`}
                  >
                    [{String(i + 1).padStart(2, "0")}]
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      isDone || isActive ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </span>
                  {isDone && (
                    <span className="ml-2 text-[10px] text-muted-foreground">done</span>
                  )}
                </div>
                {isActive && (
                  <span className="block mt-1 text-[10px] font-mono-display text-muted-foreground">
                    {step.detail}
                  </span>
                )}
              </div>
            );
          })}
          {status === "done" && (
            <div className="mt-4 pt-4 border-t border-hairline flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-signal-emerald"></span>
              <span className="text-[11px] font-mono-display text-signal-emerald font-bold">INTEL READY</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
