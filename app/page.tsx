// app/page.tsx
"use client";

import { useState } from "react";
import BuyTab from "@/components/BuyTab";
import StatusTab from "@/components/StatusTab";

type Tab = "buy" | "status";

export default function Home() {
  const [tab, setTab] = useState<Tab>("buy");

  return (
    <main className="app-shell">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-white px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00C48C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 6l6.5 6.5L12 8l4.5 4.5L23 6" />
              <path d="M1 14l6.5 6.5L12 16l4.5 4.5L23 14" opacity="0.4" />
            </svg>
          </div>
          <div>
            <p className="font-display text-[15px] font-bold leading-none text-ink">
              Thelma&apos;s Data Hub
            </p>
            <p className="mt-0.5 text-[11px] text-ink4">Instant Mobile Data · Ghana</p>
          </div>
        </div>
      </header>

      {/* Tab switcher */}
      <div className="flex gap-1 bg-surface-secondary mx-4 mt-4 rounded-xl p-1">
        {([["buy", "Buy Data"], ["status", "Transaction Status"]] as [Tab, string][]).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-all ${
              tab === key
                ? "bg-white text-ink shadow-sm"
                : "text-ink3 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="mt-2">
        {tab === "buy" && <BuyTab />}
        {tab === "status" && <StatusTab />}
      </div>
    </main>
  );
}
