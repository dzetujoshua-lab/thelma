// app/api/initiate-payment/route.ts
import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { paystackInitialize, generateReference } from "@/lib/paystack";
import { getBundleById, NETWORKS } from "@/lib/data";
import type { InitiatePaymentPayload, Transaction } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body: InitiatePaymentPayload = await req.json();
    const { phone, network, bundleId, email } = body;

    // --- Validation ---
    if (!phone || !network || !bundleId || !email) {
      return NextResponse.json(
        { error: "Missing required fields: phone, network, bundleId, email" },
        { status: 400 }
      );
    }
    if (!/^0[0-9]{9}$/.test(phone)) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
    }
    if (!["mtn", "telecel", "at"].includes(network)) {
      return NextResponse.json({ error: "Invalid network" }, { status: 400 });
    }

    // --- Resolve bundle ---
    const bundle = getBundleById(bundleId);
    if (!bundle) {
      return NextResponse.json({ error: "Bundle not found" }, { status: 404 });
    }

    const networkName = NETWORKS[network].name;
    const bundleLabel = `${bundle.size}${bundle.unit} / ${bundle.validity}`;
    const reference = generateReference();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // --- Initialize Paystack ---
    const paystackRes = await paystackInitialize({
      email,
      amountGHS: bundle.price,
      reference,
      callbackUrl: `${appUrl}/api/verify-payment?ref=${reference}`,
      metadata: {
        phone,
        network,
        bundleId,
        bundleLabel,
        networkName,
      },
    });

    if (!paystackRes.status) {
      return NextResponse.json(
        { error: "Could not initiate payment with Paystack" },
        { status: 502 }
      );
    }

    // --- Save pending transaction in Firestore ---
    const now = new Date().toISOString();
    const txnRef = adminDb.collection("transactions").doc();
    const transaction: Transaction = {
      id: txnRef.id,
      phone,
      network,
      bundleId,
      bundleLabel,
      amount: bundle.price,
      status: "pending",
      paystackRef: reference,
      createdAt: now,
      updatedAt: now,
    };

    await txnRef.set(transaction);

    return NextResponse.json({
      authorizationUrl: paystackRes.data.authorization_url,
      reference,
      transactionId: txnRef.id,
    });
  } catch (err) {
    console.error("[initiate-payment]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
