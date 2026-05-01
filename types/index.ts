// types/index.ts

export type NetworkKey = "mtn" | "telecel" | "at";

export interface Network {
  name: string;
  color: string;
  textColor: string;
  bg: string;
  border: string;
  prefixes: string[];
  logoLetter: string;
}

export interface Bundle {
  id: string;
  size: string;
  unit: "GB" | "MB";
  price: number;
  validity: string;
  popular?: boolean;
}

export type TransactionStatus = "pending" | "success" | "failed";

export interface Transaction {
  id: string;
  phone: string;
  network: NetworkKey;
  bundleId: string;
  bundleLabel: string;
  amount: number;
  status: TransactionStatus;
  paystackRef: string;
  createdAt: string; // ISO string
  updatedAt: string;
}

export interface InitiatePaymentPayload {
  phone: string;
  network: NetworkKey;
  bundleId: string;
  email: string; // required by Paystack
}

export interface InitiatePaymentResponse {
  authorizationUrl: string;
  reference: string;
  transactionId: string;
}

export interface VerifyPaymentResponse {
  status: TransactionStatus;
  transaction: Transaction;
}
