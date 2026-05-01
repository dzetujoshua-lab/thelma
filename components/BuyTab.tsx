// components/BuyTab.tsx
"use client";

import { useState, useEffect } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import clsx from "clsx";
import NetworkLogo from "@/components/NetworkLogo";
import BundleCard from "@/components/BundleCard";
import SuccessScreen from "@/components/SuccessScreen";
import { NETWORKS, BUNDLES, detectNetwork, isValidGhanaPhone, getBundleById } from "@/lib/data";
import type { NetworkKey, Transaction } from "@/types";

type Step = "buy" | "email" | "processing" | "success";

export default function BuyTab() {
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [network, setNetwork] = useState<NetworkKey | null>(null);
  const [bundleId, setBundleId] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("buy");
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Auto-detect network from phone prefix
  useEffect(() => {
    const detected = phone.length >= 3 ? detectNetwork(phone) : null;
    if (detected !== network) {
      setNetwork(detected);
      setBundleId(null);
    }
  }, [phone]);

  const selectedBundle = bundleId && network ? getBundleById(bundleId) : null;
  const phoneValid = isValidGhanaPhone(phone);
  const canBuy = phoneValid && bundleId !== null;

  const handleProceed = () => {
    if (!canBuy) return;
    setStep("email");
    setError(null);
  };

  const handlePay = async () => {
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setStep("processing");
    setError(null);

    try {
      const res = await fetch("/api/initiate-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, network, bundleId, email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Payment initiation failed.");
      }

      // Redirect to Paystack payment page
      // In a real production app this opens in the same tab.
      // For testing, we simulate success directly.
      if (process.env.NODE_ENV === "production") {
        window.location.href = data.authorizationUrl;
      } else {
        // DEV SIMULATION: fake a 2s processing delay then show success
        await new Promise((r) => setTimeout(r, 2000));
        setTransaction({
          id: data.transactionId,
          phone,
          network: network!,
          bundleId: bundleId!,
          bundleLabel: `${selectedBundle!.size}${selectedBundle!.unit} / ${selectedBundle!.validity}`,
          amount: selectedBundle!.price,
          status: "success",
          paystackRef: data.reference,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        setStep("success");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStep("email");
    }
  };

  const reset = () => {
    setPhone("");
    setEmail("");
    setNetwork(null);
    setBundleId(null);
    setStep("buy");
    setTransaction(null);
    setError(null);
  };

  if (step === "success" && transaction) {
    return <SuccessScreen transaction={transaction} onDone={reset} />;
  }

  return (
    <div className="flex flex-col">
      <div className="flex-1 overflow-y-auto px-4 pb-36">

        {/* Phone number input */}
        <p className="section-label">Phone Number</p>
        <div className="card mb-1">
          <div className="relative flex items-center">
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="0XX XXX XXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              className={clsx(
                "phone-input",
                network && `network-input-${network}`
              )}
              style={{ paddingRight: network ? "130px" : "16px" }}
            />
            {network && (
              <div
                className="absolute right-3 flex animate-fade-in items-center gap-1.5 rounded-full px-2.5 py-1"
                style={{
                  background: NETWORKS[network].bg,
                  border: `1px solid ${NETWORKS[network].border}`,
                }}
              >
                <NetworkLogo network={network} size={16} />
                <span
                  className="text-[11px] font-semibold"
                  style={{ color: NETWORKS[network].textColor }}
                >
                  {NETWORKS[network].name}
                </span>
              </div>
            )}
          </div>

          {/* Manual network chips */}
          <div className="mt-3 flex gap-2">
            {(Object.keys(NETWORKS) as NetworkKey[]).map((key) => (
              <button
                key={key}
                onClick={() => { setNetwork(key); setBundleId(null); }}
                className={clsx(
                  "flex flex-1 flex-col items-center gap-1 rounded-xl border-[1.5px] py-2.5 text-xs font-semibold transition-all",
                  network === key
                    ? "border-current"
                    : "border-border text-ink3 hover:border-ink/30"
                )}
                style={
                  network === key
                    ? { borderColor: NETWORKS[key].border, color: NETWORKS[key].textColor, background: NETWORKS[key].bg }
                    : {}
                }
              >
                <NetworkLogo network={key} size={18} />
                {NETWORKS[key].name}
              </button>
            ))}
          </div>
        </div>

        {/* Bundle grid */}
        {network && (
          <div className="animate-slide-up">
            <p className="section-label flex items-center gap-2">
              <NetworkLogo network={network} size={14} />
              {NETWORKS[network].name} Bundles
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {BUNDLES[network].map((b) => (
                <BundleCard
                  key={b.id}
                  bundle={b}
                  selected={bundleId === b.id}
                  onSelect={setBundleId}
                />
              ))}
            </div>
          </div>
        )}

        {!network && (
          <div className="mt-16 flex flex-col items-center gap-3 text-center text-ink3">
            <span className="text-4xl">📱</span>
            <p className="font-semibold text-ink2">Enter a phone number</p>
            <p className="text-sm">Network is detected automatically from the prefix</p>
          </div>
        )}

        {/* Email step (shown inline after tapping Buy) */}
        {step === "email" && (
          <div className="animate-slide-up mt-4">
            <p className="section-label">Email for Receipt</p>
            <div className="card">
              <input
                type="email"
                inputMode="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="phone-input"
              />
              {error && (
                <p className="mt-2 text-xs font-medium text-red-500">{error}</p>
              )}
              <div className="mt-3 flex items-center gap-1.5 text-xs text-ink4">
                <ShieldCheck size={13} />
                Used only for your payment receipt. Never shared.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sticky bottom CTA */}
      <div className="sticky-bottom">
        {selectedBundle && (
          <div className="mb-3 flex animate-fade-in items-center justify-between">
            <div>
              <p className="text-xs text-ink3">Selected bundle</p>
              <p className="text-sm font-semibold text-ink">
                {selectedBundle.size}{selectedBundle.unit} · {selectedBundle.validity}
              </p>
            </div>
            <p className="font-display text-lg font-bold text-ink">
              GHS {selectedBundle.price}.00
            </p>
          </div>
        )}

        {step === "buy" && (
          <button
            className="buy-btn"
            disabled={!canBuy}
            onClick={handleProceed}
          >
            Continue →
          </button>
        )}

        {step === "email" && (
          <button
            className="buy-btn"
            onClick={handlePay}
          >
            Pay GHS {selectedBundle?.price}.00 →
          </button>
        )}

        {step === "processing" && (
          <button className="buy-btn opacity-80" disabled>
            <Loader2 size={18} className="mr-2 inline-block animate-spin" />
            Processing Payment...
          </button>
        )}
      </div>
    </div>
  );
}
