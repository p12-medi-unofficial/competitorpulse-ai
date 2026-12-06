"use client";

interface ThreatMeterProps {
  score: number;
}

function threatColor(score: number) {
  if (score >= 80) return "#FB7185"; // rose/coral — critical
  if (score >= 60) return "#F59E0B"; // amber — elevated
  return "#10B981"; // emerald — low
}

export function ThreatMeter({ score }: ThreatMeterProps) {
  const color = threatColor(score);
  const circumference = 2 * Math.PI * 22;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-20 h-20">
        <svg
          className="w-20 h-20 transform -rotate-90"
          viewBox="0 0 50 50"
          fill="none"
        >
          <circle
            cx="25"
            cy="25"
            r="22"
            stroke="#1A1A1E"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx="25"
            cy="25"
            r="22"
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
            style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[9px] font-mono-display text-zinc-500 uppercase tracking-wider">
            Threat
          </span>
          <span className="text-xl font-bold font-mono-display text-zinc-100 tabular-nums">
            {score}
          </span>
          <span className="text-[9px] font-mono-display text-zinc-500">/100</span>
        </div>
      </div>
      <p className="mt-2 text-[9px] font-mono-display text-zinc-500 uppercase tracking-wider">
        Competitor Threat Index
      </p>
    </div>
  );
}
