"use client";

interface ThreatMeterProps {
  score: number;
}

function threatColor(score: number) {
  if (score >= 70) return "#EF4444"; // red — high threat
  if (score >= 40) return "#F59E0B"; // amber — moderate
  return "#10B981"; // emerald — low
}

export function ThreatMeter({ score }: ThreatMeterProps) {
  const color = threatColor(score);
  const circumference = 2 * Math.PI * 24; // r=24
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg
          className="w-24 h-24 transform -rotate-90"
          viewBox="0 0 56 56"
          fill="none"
        >
          <circle
            cx="28"
            cy="28"
            r="24"
            stroke="#18181b"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx="28"
            cy="28"
            r="24"
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
            style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono-display text-xs font-bold text-muted-foreground">THREAT</span>
          <span className="font-mono-display text-2xl font-bold text-foreground">{score}</span>
          <span className="font-mono-display text-[10px] text-muted-foreground">/100</span>
        </div>
      </div>
      <p className="mt-2 text-[11px] font-mono-display text-muted-foreground uppercase tracking-wider">
        Competitor Threat Index
      </p>
    </div>
  );
}
