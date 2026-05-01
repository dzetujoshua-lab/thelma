// app/api/verify-payment/route.ts
//
// Called by Paystack as a redirect callback after payment.
// Also callable directly via GET ?ref=<reference> to poll status.

import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { paystackVerify } from "@/lib/paystack";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const reference = searchParams.get("ref");

  if (!reference) {
    return NextResponse.json({ error: "Missing ref parameter" }, { status: 400 });
  }

  try {
    // --- Verify with Paystack ---
    const verifyRes = await paystackVerify(reference);

    if (!verifyRes.status) {
      return NextResponse.json(
        { error: "Paystack verification failed" },
        { status: 502 }
      );
    }

    const paystackStatus = verifyRes.data.status;

    // Map Paystack statuses → our internal status
    const statusMap: Record<string, "success" | "failed" | "pending"> = {
      success: "success",
      failed: "failed",
      abandoned: "failed",
      reversed: "failed",
      ongoing: "pending",
      pending: "pending",
      queued: "pending",
      processing: "pending",
    };
    const internalStatus = statusMap[paystackStatus] ?? "pending";

    // --- Update Firestore ---
    const snapshot = await adminDb
      .collection("transactions")
      .where("paystackRef", "==", reference)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    const docRef = snapshot.docs[0].ref;
    await docRef.update({
      status: internalStatus,
      updatedAt: new Date().toISOString(),
    });

    const updatedDoc = await docRef.get();
    const transaction = updatedDoc.data();

    // If this is a browser redirect from Paystack, send to the success/fail page
    const accept = req.headers.get("accept") ?? "";
    if (accept.includes("text/html")) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      return NextResponse.redirect(
        `${appUrl}?txn=${transaction?.id}&status=${internalStatus}`
      );
    }

    // Otherwise return JSON (for direct API polling)
    return NextResponse.json({ status: internalStatus, transaction });
  } catch (err) {
    console.error("[verify-payment]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
