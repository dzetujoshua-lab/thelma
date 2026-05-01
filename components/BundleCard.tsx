// components/BundleCard.tsx
"use client";
import { Check } from "lucide-react";
import type { Bundle } from "@/types";
import clsx from "clsx";

interface Props {
  bundle: Bundle;
  selected: boolean;
  onSelect: (id: string) => void;
}

export default function BundleCard({ bundle, selected, onSelect }: Props) {
  return (
    <button
      onClick={() => onSelect(bundle.id)}
      className={clsx(
        "relative rounded-2xl border-[1.5px] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]",
        selected
          ? "border-ink bg-white shadow-md"
          : "border-border bg-white hover:border-ink/30"
      )}
    >
      {/* Popular badge */}
      {bundle.popular && (
        <span className="absolute right-0 top-2.5 rounded-l-md bg-green px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
          HOT
        </span>
      )}

      {/* Selected check */}
      {selected && (
        <span className="absolute left-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink">
          <Check size={11} strokeWidth={3} className="text-white" />
        </span>
      )}

      {/* Bundle size */}
      <p className="font-display text-2xl font-bold leading-none text-ink">
        {bundle.size}
        <span className="ml-0.5 text-sm font-medium text-ink3">{bundle.unit}</span>
      </p>

      <p className="mt-1 text-xs text-ink4">{bundle.validity}</p>

      {/* Price */}
      <p className="mt-3 font-display text-[17px] font-bold text-ink">
        GHS {bundle.price}
        <span className="text-xs font-medium text-ink3">.00</span>
      </p>
    </button>
  );
}
