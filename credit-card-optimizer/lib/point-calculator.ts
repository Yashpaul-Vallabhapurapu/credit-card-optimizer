import redemptionData from "@/data/redemption-values.json";
import { Card, WalletCard } from "./types";

type Currency = "UR" | "MR" | "TYP" | "miles" | "cash_back";

interface RedemptionData {
  [currency: string]: {
    cash_back?: number;
    transfer_average?: number;
    transfer_best_case?: number;
    redemptions: { method: string; cpp: number; notes: string }[];
  };
}

const data = redemptionData as RedemptionData;

export function getPointValue(currency: Currency, cpp?: number): number {
  if (cpp) return cpp;
  const currencyData = data[currency];
  if (!currencyData) return 1.0;
  return currencyData.transfer_average ?? currencyData.cash_back ?? 1.0;
}

export function calculatePointsValue(points: number, currency: Currency): number {
  const cpp = getPointValue(currency);
  return (points * cpp) / 100;
}

export function getRedemptionOptions(currency: Currency) {
  return data[currency]?.redemptions ?? [];
}

export function calculateWalletTotalValue(
  walletCards: WalletCard[],
  allCards: Card[]
): number {
  return walletCards.reduce((total, wc) => {
    const card = allCards.find((c) => c.id === wc.card_id);
    if (!card) return total;
    const value = calculatePointsValue(wc.points_balance, card.points_currency as Currency);
    return total + value;
  }, 0);
}

export function getBestRedemption(currency: Currency): { method: string; cpp: number; notes: string } | null {
  const options = getRedemptionOptions(currency);
  if (!options.length) return null;
  return options.reduce((best, curr) => (curr.cpp > best.cpp ? curr : best));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPoints(points: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(points));
}
