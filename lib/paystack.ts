// lib/paystack.ts
// Server-side Paystack helpers — only used in API routes

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY!;
const BASE_URL = "https://api.paystack.co";

interface PaystackInitResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: {
    status: "success" | "failed" | "abandoned" | "ongoing" | "pending" | "reversed" | "queued" | "processing";
    reference: string;
    amount: number; // in kobo/pesewas
    customer: { email: string };
    paid_at: string;
    metadata: Record<string, string>;
  };
}

/**
 * Initialize a Paystack transaction.
 * Amount is in GHS — we convert to pesewas (×100).
 */
export async function paystackInitialize(params: {
  email: string;
  amountGHS: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, string>;
}): Promise<PaystackInitResponse> {
  const res = await fetch(`${BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountGHS * 100, // Convert to pesewas
      reference: params.reference,
      callback_url: params.callbackUrl,
      currency: "GHS",
      metadata: params.metadata,
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Paystack init failed: ${error}`);
  }

  return res.json();
}

/**
 * Verify a Paystack transaction by reference.
 */
export async function paystackVerify(
  reference: string
): Promise<PaystackVerifyResponse> {
  const res = await fetch(
    `${BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
    }
  );

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Paystack verify failed: ${error}`);
  }

  return res.json();
}

/** Generate a unique Paystack-safe reference */
export function generateReference(prefix = "TDH"): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}
