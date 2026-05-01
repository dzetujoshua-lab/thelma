// lib/data.ts
import type { Network, Bundle, NetworkKey } from "@/types";

export const NETWORKS: Record<NetworkKey, Network> = {
  mtn: {
    name: "MTN",
    color: "#FFCC00",
    textColor: "#7a5f00",
    bg: "#FFFBEB",
    border: "#FFCC00",
    prefixes: ["024", "054", "055", "059", "025"],
    logoLetter: "M",
  },
  telecel: {
    name: "Telecel",
    color: "#E30613",
    textColor: "#8b0000",
    bg: "#FFF1F1",
    border: "#E30613",
    prefixes: ["020", "050"],
    logoLetter: "T",
  },
  at: {
    name: "AT",
    color: "#0066B3",
    textColor: "#003f70",
    bg: "#EFF6FF",
    border: "#0066B3",
    prefixes: ["027", "057", "026", "056"],
    logoLetter: "A",
  },
};

export const BUNDLES: Record<NetworkKey, Bundle[]> = {
  mtn: [
    { id: "mtn_500mb", size: "500", unit: "MB", price: 3, validity: "1 Day" },
    { id: "mtn_1gb", size: "1", unit: "GB", price: 5, validity: "1 Day" },
    { id: "mtn_2gb", size: "2", unit: "GB", price: 9, validity: "3 Days", popular: true },
    { id: "mtn_5gb", size: "5", unit: "GB", price: 20, validity: "7 Days" },
    { id: "mtn_10gb", size: "10", unit: "GB", price: 35, validity: "30 Days" },
    { id: "mtn_20gb", size: "20", unit: "GB", price: 60, validity: "30 Days" },
  ],
  telecel: [
    { id: "tcl_250mb", size: "250", unit: "MB", price: 2, validity: "1 Day" },
    { id: "tcl_1gb", size: "1", unit: "GB", price: 5, validity: "1 Day" },
    { id: "tcl_3gb", size: "3", unit: "GB", price: 12, validity: "7 Days", popular: true },
    { id: "tcl_5gb", size: "5", unit: "GB", price: 18, validity: "7 Days" },
    { id: "tcl_10gb", size: "10", unit: "GB", price: 30, validity: "30 Days" },
    { id: "tcl_15gb", size: "15", unit: "GB", price: 45, validity: "30 Days" },
  ],
  at: [
    { id: "at_500mb", size: "500", unit: "MB", price: 3, validity: "1 Day" },
    { id: "at_1gb", size: "1", unit: "GB", price: 5, validity: "2 Days" },
    { id: "at_2gb", size: "2", unit: "GB", price: 8, validity: "3 Days", popular: true },
    { id: "at_5gb", size: "5", unit: "GB", price: 17, validity: "7 Days" },
    { id: "at_10gb", size: "10", unit: "GB", price: 32, validity: "30 Days" },
    { id: "at_20gb", size: "20", unit: "GB", price: 55, validity: "30 Days" },
  ],
};

export function detectNetwork(phone: string): NetworkKey | null {
  const prefix = phone.slice(0, 3);
  for (const [key, net] of Object.entries(NETWORKS)) {
    if (net.prefixes.includes(prefix)) return key as NetworkKey;
  }
  return null;
}

export function getBundleById(bundleId: string): Bundle | undefined {
  for (const bundles of Object.values(BUNDLES)) {
    const found = bundles.find((b) => b.id === bundleId);
    if (found) return found;
  }
  return undefined;
}

export function isValidGhanaPhone(phone: string): boolean {
  return /^0[0-9]{9}$/.test(phone);
}
