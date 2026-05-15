"use client";

import { useWalletStore } from "@/lib/store";
import { getAllCards } from "@/lib/recommendation-engine";
import { formatCurrency } from "@/lib/point-calculator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";

export default function Benefits() {
  const { cards: walletCards, toggleBenefit } = useWalletStore();
  const allCards = getAllCards();

  const walletWithDetails = walletCards
    .map((wc) => {
      const card = allCards.find((c) => c.id === wc.card_id);
      if (!card) return null;
      return { wc, card };
    })
    .filter(Boolean) as { wc: (typeof walletCards)[0]; card: ReturnType<typeof getAllCards>[0] }[];

  const totalBenefitValue = walletWithDetails.reduce(
    (sum, { card }) => sum + card.benefits.reduce((s, b) => s + b.annual_value, 0),
    0
  );

  const usedValue = walletWithDetails.reduce((sum, { wc, card }) => {
    return (
      sum +
      card.benefits
        .filter((b) => wc.used_benefits.includes(b.name))
        .reduce((s, b) => s + b.annual_value, 0)
    );
  }, 0);

  const unusedValue = totalBenefitValue - usedValue;

  if (walletCards.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Benefits Tracker</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Mark which benefits you've used this year</p>
        </div>
        <Card>
          <CardContent className="py-16 text-center text-slate-400">
            <p className="text-5xl mb-3">🎁</p>
            <p className="font-medium">No cards in your wallet</p>
            <p className="text-sm mt-1">Add cards to track their annual benefits</p>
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
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Benefits Tracker</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Track which annual benefits you've used — maximize your card value
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Benefit Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatCurrency(totalBenefitValue)}</div>
            <p className="text-xs text-slate-500 mt-1">across all cards</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Benefits Used</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{formatCurrency(usedValue)}</div>
            <p className="text-xs text-slate-500 mt-1">redeemed this year</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Remaining Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${unusedValue > 0 ? "text-amber-500" : "text-green-600"}`}>
              {formatCurrency(unusedValue)}
            </div>
            <p className="text-xs text-slate-500 mt-1">still unclaimed</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress bar */}
      {totalBenefitValue > 0 && (
        <Card>
          <CardContent className="pt-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">Overall progress</span>
              <span className="text-slate-500">
                {formatCurrency(usedValue)} / {formatCurrency(totalBenefitValue)}
              </span>
            </div>
            <Progress value={(usedValue / totalBenefitValue) * 100} className="h-3" />
            <p className="text-xs text-slate-500 mt-2">
              {Math.round((usedValue / totalBenefitValue) * 100)}% of annual benefits used
            </p>
          </CardContent>
        </Card>
      )}

      {/* Per-card benefits */}
      <div className="space-y-4">
        {walletWithDetails.map(({ wc, card }) => {
          if (card.benefits.length === 0) return null;
          const cardUsed = card.benefits
            .filter((b) => wc.used_benefits.includes(b.name))
            .reduce((s, b) => s + b.annual_value, 0);
          const cardTotal = card.benefits.reduce((s, b) => s + b.annual_value, 0);

          return (
            <Card key={wc.card_id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{card.category_icon}</span>
                    <CardTitle className="text-base">{card.name}</CardTitle>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green-600">{formatCurrency(cardUsed)} used</p>
                    <p className="text-xs text-slate-500">of {formatCurrency(cardTotal)}</p>
                  </div>
                </div>
                <Progress value={(cardUsed / cardTotal) * 100} className="h-2 mt-2" />
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {card.benefits.map((benefit) => {
                  const isUsed = wc.used_benefits.includes(benefit.name);
                  return (
                    <div
                      key={benefit.name}
                      className={`flex items-center justify-between p-3 rounded-lg border transition-colors cursor-pointer ${
                        isUsed
                          ? "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800"
                          : "hover:bg-slate-50 dark:hover:bg-slate-900 border-slate-200 dark:border-slate-700"
                      }`}
                      onClick={() => toggleBenefit(wc.card_id, benefit.name)}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isUsed
                              ? "bg-green-500 border-green-500 text-white"
                              : "border-slate-300 dark:border-slate-600"
                          }`}
                        >
                          {isUsed && <span className="text-xs">✓</span>}
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${isUsed ? "line-through text-slate-400" : ""}`}>
                            {benefit.name}
                          </p>
                          <p className="text-xs text-slate-500 capitalize">{benefit.frequency} benefit</p>
                        </div>
                      </div>
                      <Badge
                        variant={isUsed ? "secondary" : "outline"}
                        className={isUsed ? "text-slate-400" : "text-green-600 border-green-300"}
                      >
                        {formatCurrency(benefit.annual_value)}
                      </Badge>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          );
        })}

        {walletWithDetails.every(({ card }) => card.benefits.length === 0) && (
          <Card>
            <CardContent className="py-10 text-center text-slate-400">
              <p className="text-4xl mb-2">📋</p>
              <p className="text-sm">None of your cards have trackable annual benefits</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
