// app/api/check-transaction/route.ts
// GET /api/check-transaction?id=<transactionId>
// GET /api/check-transaction?ref=<paystackRef>

import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const ref = searchParams.get("ref");

  if (!id && !ref) {
    return NextResponse.json(
      { error: "Provide either id or ref query parameter" },
      { status: 400 }
    );
  }

  try {
    let snapshot;

    if (id) {
      const doc = await adminDb.collection("transactions").doc(id).get();
      if (!doc.exists) {
        return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
      }
      return NextResponse.json({ transaction: doc.data() });
    }

    // Search by paystackRef
    snapshot = await adminDb
      .collection("transactions")
      .where("paystackRef", "==", ref)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    return NextResponse.json({ transaction: snapshot.docs[0].data() });
  } catch (err) {
    console.error("[check-transaction]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
