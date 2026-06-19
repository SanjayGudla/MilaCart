import type { ApiCartItem } from "./api";

const STORE_LABELS: Record<string, string> = {
  amazon: "Amazon",
  flipkart: "Flipkart",
  myntra: "Myntra",
};

export function storeLabel(storeId: string): string {
  return STORE_LABELS[storeId] ?? storeId;
}

export function groupItemsByStore(items: ApiCartItem[]): Map<string, ApiCartItem[]> {
  const groups = new Map<string, ApiCartItem[]>();
  for (const item of items) {
    const list = groups.get(item.storeId) ?? [];
    list.push(item);
    groups.set(item.storeId, list);
  }
  return groups;
}

export function formatPrice(amount?: number | null, currency = "INR"): string {
  if (amount == null) return "";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
