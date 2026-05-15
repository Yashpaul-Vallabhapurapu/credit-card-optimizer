"use client";

import { useWalletStore } from "@/lib/store";
import { getAllCards, scoreCard } from "@/lib/recommendation-engine";
import { formatCurrency, formatPoints } from "@/lib/point-calculator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SpendingProfile, Card as CardType } from "@/lib/types";

const CATEGORIES: { key: keyof SpendingProfile; label: string; icon: string }[] = [
  { key: "dining", label: "Dining", icon: "🍽️" },
  { key: "travel", label: "Travel", icon: "✈️" },
  { key: "groceries", label: "Groceries", icon: "🛒" },
  { key: "gas", label: "Gas", icon: "⛽" },
  { key: "streaming", label: "Streaming", icon: "📺" },
  { key: "other", label: "Other", icon: "💳" },
];

export default function Optimize() {
  const { cards: walletCards, spending } = useWalletStore();
  const allCards = getAllCards();
  const owned_ids = walletCards.map((c) => c.card_id);

  const ownedCardDetails = walletCards
    .map((wc) => allCards.find((c) => c.id === wc.card_id))
    .filter(Boolean) as CardType[];

  // Best card per category from wallet
  const categoryBest = CATEGORIES.map(({ key, label, icon }) => {
    const monthlySpend = spending[key];
    const best = ownedCardDetails.reduce<{ card: CardType; rate: number; annualValue: number } | null>(
      (acc, card) => {
        const rate = card.rewards_rates[key] ?? 1;
        const annualValue = (monthlySpend * rate * 12 * card.point_value_cpp) / 100;
        if (!acc || rate > acc.rate) return { card, rate, annualValue };
        return acc;
      },
      null
    );
    return { key, label, icon, monthlySpend, best };
  });

  // Gap analysis — top card NOT in wallet that would improve a category
  const gaps = CATEGORIES.map(({ key, label, icon }) => {
    const ownedBestRate = ownedCardDetails.reduce(
      (max, c) => Math.max(max, c.rewards_rates[key] ?? 1),
      0
    );
    const betterCards = allCards
      .filter((c) => !owned_ids.includes(c.id))
      .filter((c) => (c.rewards_rates[key] ?? 1) > ownedBestRate)
      .sort((a, b) => (b.rewards_rates[key] ?? 1) - (a.rewards_rates[key] ?? 1));

    return { key, label, icon, ownedBestRate, betterCards };
  }).filter((g) => g.betterCards.length > 0 && g.ownedBestRate < 3);

  // Portfolio value summary
  const totalAnnualRewards = ownedCardDetails.reduce((sum, card) => {
    const result = scoreCard(card, spending, owned_ids);
    return sum + result.annual_rewards_value;
  }, 0);

  const totalAnnualFees = ownedCardDetails.reduce((sum, c) => sum + c.annual_fee, 0);
  const netValue = totalAnnualRewards - totalAnnualFees;

  if (walletCards.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Optimize</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            See which card to use for each category
          </p>
        </div>
        <Card>
          <CardContent className="py-16 text-center text-slate-400">
            <p className="text-5xl mb-3">⚡</p>
            <p className="font-medium">Add cards to your wallet to get optimization tips</p>
            <Link href="/my-wallet">
              <Button className="mt-4">Go to My Wallet</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Optimize</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Best card for each category and portfolio gap analysis
        </p>
      </div>

      {/* Portfolio summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Annual Rewards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalAnnualRewards)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Annual Fees</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{formatCurrency(totalAnnualFees)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Net Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netValue >= 0 ? "text-green-600" : "text-red-500"}`}>
              {netValue >= 0 ? "+" : ""}{formatCurrency(netValue)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Best card per category */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Best Card Per Category</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {categoryBest.map(({ key, label, icon, monthlySpend, best }) => (
            <div
              key={key}
              className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{icon}</span>
                <div>
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-xs text-slate-500">{formatCurrency(monthlySpend)}/mo</p>
                </div>
              </div>

              {best ? (
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <span className="text-sm">{best.card.category_icon}</span>
                    <p className="text-sm font-medium">{best.card.name}</p>
                    <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {best.rate}x
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatCurrency(best.annualValue)}/yr · {best.card.points_currency}
                  </p>
                </div>
              ) : (
                <Badge variant="outline" className="text-slate-400">No cards</Badge>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Per-card performance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Card Performance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {ownedCardDetails.map((card) => {
            const result = scoreCard(card, spending, owned_ids);
            return (
              <div key={card.id} className="border rounded-lg p-4 dark:border-slate-700">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{card.category_icon}</span>
                    <div>
                      <p className="font-medium text-sm">{card.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(card.annual_fee === 0 ? 0 : card.annual_fee)} annual fee
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{formatCurrency(result.annual_rewards_value)}</p>
                    <p className={`text-sm ${result.net_value >= 0 ? "text-slate-500" : "text-red-500"}`}>
                      {result.net_value >= 0 ? "+" : ""}{formatCurrency(result.net_value)} net
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {result.breakdown.map((b) => (
                    <span
                      key={b.category}
                      className="text-xs bg-slate-100 dark:bg-slate-800 rounded px-2 py-0.5"
                    >
                      {b.category}: {formatPoints(b.points)} pts ({formatCurrency(b.value)})
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Gap analysis */}
      {gaps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Portfolio Gaps</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-500">
              Cards not in your wallet that would earn more in these categories:
            </p>
            {gaps.map(({ key, label, icon, ownedBestRate, betterCards }) => {
              const top = betterCards[0];
              const topRate = top.rewards_rates[key] ?? 1;
              return (
                <div key={key} className="flex items-start justify-between p-3 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20">
                  <div className="flex items-start gap-3">
                    <span className="text-xl">{icon}</span>
                    <div>
                      <p className="text-sm font-medium">{label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Your best: {ownedBestRate}x → {top.name}: {topRate}x
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                        +{formatCurrency(
                          (spending[key] * (topRate - ownedBestRate) * 12 * top.point_value_cpp) / 100
                        )}/yr uplift
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{top.category_icon}</span>
                    <Badge variant="outline" className="text-amber-700 border-amber-300 dark:text-amber-400 dark:border-amber-700">
                      {topRate}x
                    </Badge>
                  </div>
                </div>
              );
            })}
            <Link href="/card-finder">
              <Button variant="outline" className="w-full mt-2">Explore These Cards →</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
