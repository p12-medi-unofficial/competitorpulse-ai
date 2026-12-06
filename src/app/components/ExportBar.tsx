"use client";

import React from "react";
import { Download, Clock, Trash2, Plus } from "lucide-react";

interface ScanRecord {
  id: string;
  targetUrl: string;
  companyName: string;
  timestamp: number;
}

const STORAGE_KEY = "cp_recent_scans";
const MAX_SCANS = 10;

interface ExportBarProps {
  targetUrl: string;
  companyName: string;
  onDownload: () => void;
  onCopy: () => void;
  onLoadScan: (scan: ScanRecord) => void;
}

export function ExportBar({
  targetUrl,
  companyName,
  onDownload,
  onCopy,
  onLoadScan,
}: ExportBarProps) {
  const [scans, setScans] = React.useState<ScanRecord[]>([]);
  const [toast, setToast] = React.useState<{ message: string; type: "success" | "error" } | null>(null);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setScans(JSON.parse(raw));
    } catch {}
  }, []);

  React.useEffect(() => {
    if (targetUrl && companyName) {
      const record: ScanRecord = {
        id: `${Date.now()}`,
        targetUrl,
        companyName,
        timestamp: Date.now(),
      };
      const updated = [record, ...scans.filter((s) => s.targetUrl !== targetUrl)].slice(0, MAX_SCANS);
      setScans(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {}
    }
  }, [targetUrl, companyName, scans]);

  const handleDelete = (id: string) => {
    setScans((prev) => prev.filter((s) => s.id !== id));
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const all = raw ? JSON.parse(raw) : [];
      const filtered = all.filter((s: ScanRecord) => s.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch {}
  };

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="px-6 pb-6">
      <div className="max-w-6xl mx-auto">
        {/* Export & Recent Scans Bar */}
        <div className="card p-5 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-[11px] font-mono-display text-muted-foreground uppercase tracking-wider">
                Export & Recent Scans
              </h3>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onDownload}
                className="btn-secondary px-4 py-2 text-[11px] font-mono-display font-bold uppercase tracking-wider flex items-center gap-2"
              >
                <Download className="w-3 h-3" /> Download Battlecard (.md)
              </button>
              <button
                onClick={onCopy}
                className="btn-ghost px-3 py-2 text-[11px] font-mono-display border border-hairline flex items-center gap-2"
              >
                <Plus className="w-3 h-3" /> Copy
              </button>
            </div>
          </div>

          {/* Recent Scans */}
          <div className="mt-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-mono-display text-muted-foreground uppercase tracking-wider">
                Recent Scans
              </p>
              {scans.length === 0 ? null : (
                <button
                  onClick={() => {
                    localStorage.removeItem(STORAGE_KEY);
                    setScans([]);
                    showToast("Scan history cleared", "success");
                  }}
                  className="text-[10px] font-mono-display text-destructive hover:text-destructive/80 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Clear All
                </button>
              )}
            </div>

            <div className="space-y-2">
              {scans.length === 0 ? (
                <p className="text-[11px] text-muted-foreground font-mono-display py-4 text-center">
                  No recent scans. Analyze a competitor to save it here.
                </p>
              ) : (
                scans.map((scan) => (
                  <button
                    key={scan.id}
                    onClick={() => onLoadScan(scan)}
                    className="flex items-center justify-between w-full px-3 py-2.5 rounded border border-hairline bg-card/30 text-left hover:bg-secondary/50 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-mono-display text-foreground">{scan.companyName}</div>
                        <div className="text-[10px] text-muted-foreground font-mono-display">{scan.targetUrl}</div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(scan.id);
                        showToast("Removed from recent scans", "success");
                      }}
                      className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded border border-hairline bg-background flex items-center justify-center text-[10px] text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div className="toast">
            <div
              className={`toast-item border-l-2 ${
                toast.type === "success"
                  ? "border-signal-emerald"
                  : "border-destructive"
              }`}
            >
              <div className="text-sm text-foreground">{toast.message}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
