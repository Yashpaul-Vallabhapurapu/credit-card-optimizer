"use client";

import { useWalletStore } from "@/lib/store";
import { getAllCards } from "@/lib/recommendation-engine";
import { calculateWalletTotalValue, formatCurrency, formatPoints } from "@/lib/point-calculator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const CATEGORY_ICONS: Record<string, string> = {
  dining: "🍽️",
  travel: "✈️",
  groceries: "🛒",
  gas: "⛽",
  streaming: "📺",
  other: "💳",
};

export default function Dashboard() {
  const { cards: walletCards, spending } = useWalletStore();
  const allCards = getAllCards();

  const totalValue = calculateWalletTotalValue(walletCards, allCards);

  const totalPoints = walletCards.reduce((sum, wc) => sum + wc.points_balance, 0);

  // Best card per top spending category
  const topCategories = Object.entries(spending)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const ownedCardDetails = walletCards.map((wc) =>
    allCards.find((c) => c.id === wc.card_id)
  ).filter(Boolean);

  const totalAnnualFees = ownedCardDetails.reduce(
    (sum, c) => sum + (c?.annual_fee ?? 0),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Your credit card portfolio at a glance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Cards in Wallet</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{walletCards.length}</div>
            <p className="text-xs text-slate-500 mt-1">
              {formatCurrency(totalAnnualFees)}/yr in fees
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Points Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatCurrency(totalValue)}</div>
            <p className="text-xs text-slate-500 mt-1">{formatPoints(totalPoints)} pts total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Monthly Spend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {formatCurrency(Object.values(spending).reduce((s, v) => s + v, 0))}
            </div>
            <p className="text-xs text-slate-500 mt-1">across all categories</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Transfer Partners</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {new Set(ownedCardDetails.flatMap((c) => c?.transfer_partners ?? [])).size}
            </div>
            <p className="text-xs text-slate-500 mt-1">airlines & hotels</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Wallet cards */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">My Cards</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {walletCards.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <p className="text-4xl mb-2">💳</p>
                <p className="text-sm">No cards yet</p>
                <Link href="/my-wallet">
                  <Button size="sm" className="mt-3">Add Your First Card</Button>
                </Link>
              </div>
            ) : (
              <>
                {walletCards.map((wc) => {
                  const card = allCards.find((c) => c.id === wc.card_id);
                  if (!card) return null;
                  return (
                    <div key={wc.card_id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{card.category_icon}</span>
                        <div>
                          <p className="text-sm font-medium">{card.name}</p>
                          <p className="text-xs text-slate-500">
                            {formatPoints(wc.points_balance)} {card.points_currency}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary">{card.issuer.toUpperCase()}</Badge>
                    </div>
                  );
                })}
                <Link href="/my-wallet">
                  <Button variant="outline" size="sm" className="w-full mt-2">Manage Wallet</Button>
                </Link>
              </>
            )}
          </CardContent>
        </Card>

        {/* Top spend categories */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Spending Categories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topCategories.map(([cat, amount]) => {
              const bestCard = ownedCardDetails.reduce<{ name: string; rate: number } | null>(
                (best, card) => {
                  if (!card) return best;
                  const rate = card.rewards_rates[cat as keyof typeof card.rewards_rates] ?? 1;
                  if (!best || rate > best.rate) return { name: card.name, rate };
                  return best;
                },
                null
              );
              return (
                <div key={cat} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{CATEGORY_ICONS[cat]}</span>
                    <div>
                      <p className="text-sm font-medium capitalize">{cat}</p>
                      <p className="text-xs text-slate-500">{formatCurrency(amount)}/mo</p>
                    </div>
                  </div>
                  {bestCard ? (
                    <Badge variant="outline" className="text-xs">
                      {bestCard.rate}x — {bestCard.name.split(" ").slice(-1)[0]}
                    </Badge>
                  ) : (
                    <Link href="/card-finder">
                      <Badge variant="outline" className="text-xs text-blue-600 cursor-pointer">
                        Find a card →
                      </Badge>
                    </Link>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/card-finder">
            <Button variant="outline">🔍 Find Best Card</Button>
          </Link>
          <Link href="/optimize">
            <Button variant="outline">⚡ Optimize Spend</Button>
          </Link>
          <Link href="/benefits">
            <Button variant="outline">🎁 Track Benefits</Button>
          </Link>
          <Link href="/travel-hacks">
            <Button variant="outline">✈️ Travel Hacks AI</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
