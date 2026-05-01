// components/SuccessScreen.tsx
"use client";

import { CheckCircle2 } from "lucide-react";
import NetworkLogo from "@/components/NetworkLogo";
import { NETWORKS } from "@/lib/data";
import type { Transaction } from "@/types";

interface Props {
  transaction: Transaction;
  onDone: () => void;
}

const ROW = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between border-b border-dashed border-border py-2.5 last:border-0">
    <span className="text-sm text-ink3">{label}</span>
    <span className="text-sm font-semibold text-ink">{value}</span>
  </div>
);

export default function SuccessScreen({ transaction, onDone }: Props) {
  const network = NETWORKS[transaction.network];
  const date = new Date(transaction.createdAt).toLocaleString("en-GH", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <div className="animate-fade-in flex min-h-[80vh] flex-col items-center justify-center px-6 py-10">
      {/* Success icon */}
      <div className="mb-5 animate-pop-in rounded-full bg-green p-5">
        <CheckCircle2 size={44} strokeWidth={2} className="text-white" />
      </div>

      <h2 className="font-display text-2xl font-bold text-ink">Data Sent! 🎉</h2>
      <p className="mt-2 text-center text-sm text-ink3">
        <span className="font-semibold text-ink">{transaction.bundleLabel}</span>
        {" "}has been sent to <span className="font-semibold text-ink">{transaction.phone}</span>
      </p>

      {/* Receipt card */}
      <div className="mt-6 w-full rounded-2xl bg-surface-secondary p-4">
        <div className="mb-3 flex items-center gap-2">
          <NetworkLogo network={transaction.network} size={22} />
          <span className="text-sm font-semibold text-ink">{network.name} Data</span>
        </div>

        <ROW label="Bundle" value={transaction.bundleLabel} />
        <ROW label="Amount Paid" value={`GHS ${transaction.amount}.00`} />
        <ROW label="Phone" value={transaction.phone} />
        <ROW label="Date" value={date} />
        <div className="flex items-center justify-between pt-2.5">
          <span className="text-sm text-ink3">Transaction ID</span>
          <span className="font-mono text-xs font-semibold text-green">
            {transaction.paystackRef}
          </span>
        </div>
      </div>

      <button
        className="buy-btn mt-6 w-full"
        onClick={onDone}
      >
        Buy More Data
      </button>
    </div>
  );
}
