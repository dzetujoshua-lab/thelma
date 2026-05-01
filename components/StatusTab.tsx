// components/StatusTab.tsx
"use client";

import { useState } from "react";
import { Search, Loader2, CheckCircle2, Clock, XCircle } from "lucide-react";
import NetworkLogo from "@/components/NetworkLogo";
import { NETWORKS } from "@/lib/data";
import type { Transaction, TransactionStatus } from "@/types";

const STATUS_CONFIG: Record<TransactionStatus, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  success: { label: "Successful", icon: <CheckCircle2 size={14} />, color: "#15803D", bg: "#DCFCE7" },
  pending: { label: "Pending", icon: <Clock size={14} />, color: "#92400E", bg: "#FEF9C3" },
  failed: { label: "Failed", icon: <XCircle size={14} />, color: "#B91C1C", bg: "#FEE2E2" },
};

export default function StatusTab() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Transaction | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);
    setNotFound(false);
    setError(null);

    try {
      // Decide whether the query looks like a Firestore doc ID or a Paystack ref
      const isRef = query.startsWith("TDH-");
      const param = isRef ? `ref=${query}` : `id=${query}`;
      const res = await fetch(`/api/check-transaction?${param}`);

      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      if (!res.ok) throw new Error("Server error");

      const data = await res.json();
      setResult(data.transaction);
    } catch (err) {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const statusCfg = result ? STATUS_CONFIG[result.status] : null;
  const date = result
    ? new Date(result.createdAt).toLocaleString("en-GH", {
        day: "numeric", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      })
    : null;

  return (
    <div className="px-4 py-2 pb-10">
      {/* Search box */}
      <div className="card mb-4">
        <p className="mb-1 font-display text-base font-semibold text-ink">Check Transaction</p>
        <p className="mb-3 text-sm text-ink3">Enter your transaction or reference ID</p>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="TDH-... or transaction ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && check()}
            className="phone-input flex-1"
          />
          <button
            onClick={check}
            disabled={loading || !query.trim()}
            className="flex items-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-semibold text-white disabled:bg-ink3"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          </button>
        </div>
      </div>

      {/* Result */}
      {result && statusCfg && (
        <div className="animate-slide-up card">
          {/* Status badge */}
          <div
            className="mb-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold"
            style={{ background: statusCfg.bg, color: statusCfg.color }}
          >
            {statusCfg.icon}
            {statusCfg.label}
          </div>

          {/* Network header */}
          <div className="mb-3 flex items-center gap-2">
            <NetworkLogo network={result.network} size={24} />
            <span className="font-semibold text-ink">{NETWORKS[result.network].name} Data</span>
          </div>

          {/* Details */}
          {[
            ["Bundle", result.bundleLabel],
            ["Amount", `GHS ${result.amount}.00`],
            ["Phone", result.phone],
            ["Date", date!],
            ["Reference", result.paystackRef],
          ].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between border-b border-border py-2.5 last:border-0">
              <span className="text-sm text-ink3">{label}</span>
              <span className={`text-sm font-semibold ${label === "Reference" ? "font-mono text-xs text-green" : "text-ink"}`}>
                {value}
              </span>
            </div>
          ))}
        </div>
      )}

      {notFound && (
        <div className="animate-fade-in card flex flex-col items-center py-10 text-center text-ink3">
          <span className="mb-2 text-4xl">🔍</span>
          <p className="font-semibold text-ink">Not Found</p>
          <p className="mt-1 text-sm">No transaction matches this ID</p>
        </div>
      )}

      {error && (
        <div className="card border-red-200 bg-red-50 text-sm text-red-700">{error}</div>
      )}

      {/* Empty state */}
      {!result && !notFound && !error && !loading && (
        <div className="mt-8 flex flex-col items-center gap-2 text-center text-ink3">
          <span className="text-4xl">🧾</span>
          <p className="text-sm">Enter a transaction ID or reference above to check its status</p>
        </div>
      )}
    </div>
  );
}
