"use client";

import { useState } from "react";
import { useWalletStore } from "@/lib/store";
import { getRecommendations } from "@/lib/recommendation-engine";
import { formatCurrency, formatPoints } from "@/lib/point-calculator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SpendingProfile } from "@/lib/types";

const CATEGORIES: { key: keyof SpendingProfile; label: string; icon: string; max: number }[] = [
  { key: "dining", label: "Dining", icon: "🍽️", max: 2000 },
  { key: "travel", label: "Travel", icon: "✈️", max: 3000 },
  { key: "groceries", label: "Groceries", icon: "🛒", max: 2000 },
  { key: "gas", label: "Gas", icon: "⛽", max: 500 },
  { key: "streaming", label: "Streaming", icon: "📺", max: 200 },
  { key: "other", label: "Other", icon: "💳", max: 2000 },
];

const REWARD_OPTIONS = [
  { value: "any", label: "Any rewards" },
  { value: "travel", label: "Travel points" },
  { value: "cash_back", label: "Cash back" },
  { value: "UR", label: "Chase UR" },
  { value: "MR", label: "Amex MR" },
  { value: "TYP", label: "Citi TYP" },
  { value: "miles", label: "Capital One Miles" },
];

export default function CardFinder() {
  const { cards: walletCards, spending, preferences, updateSpending, updatePreferences } = useWalletStore();
  const owned_ids = walletCards.map((c) => c.card_id);

  const recommendations = getRecommendations(spending, preferences, owned_ids);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Card Finder</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Tune your monthly spending to see which cards earn you the most
        </p>
      </div>

      <div className="grid lg:grid-cols-[380px_1fr] gap-6">
        {/* Controls */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Monthly Spending</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {CATEGORIES.map(({ key, label, icon, max }) => (
                <div key={key} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-sm font-medium">
                      {icon} {label}
                    </Label>
                    <span className="text-sm font-mono text-slate-600 dark:text-slate-400">
                      {formatCurrency(spending[key])}/mo
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={max}
                    step={25}
                    value={[spending[key]]}
                    onValueChange={(val) => {
                      const v = Array.isArray(val) ? val[0] : val;
                      updateSpending({ [key]: v });
                    }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Max Annual Fee</Label>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>$0</span>
                  <span className="font-mono">{formatCurrency(preferences.annual_fee_max)}</span>
                  <span>$700</span>
                </div>
                <Slider
                  min={0}
                  max={700}
                  step={25}
                  value={[preferences.annual_fee_max]}
                  onValueChange={(val) => {
                    const v = Array.isArray(val) ? val[0] : val;
                    updatePreferences({ annual_fee_max: v });
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Preferred Rewards</Label>
                <Select
                  value={preferences.preferred_rewards[0] ?? "any"}
                  onValueChange={(v) => { if (v) updatePreferences({ preferred_rewards: [v] }); }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REWARD_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Credit Score</Label>
                <Select
                  value={preferences.credit_score}
                  onValueChange={(v) => {
                    if (v) updatePreferences({ credit_score: v as "excellent" | "good" | "fair" });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellent">Excellent (750+)</SelectItem>
                    <SelectItem value="good">Good (670–749)</SelectItem>
                    <SelectItem value="fair">Fair (580–669)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <div className="space-y-4">
          <p className="text-sm text-slate-500">{recommendations.length} cards match your profile</p>
          {recommendations.map((result, i) => (
            <Card
              key={result.card.id}
              className={result.already_owned ? "border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20" : ""}
            >
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="text-2xl mt-0.5">{result.card.category_icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-slate-900 dark:text-white">{result.card.name}</p>
                        {i === 0 && !result.already_owned && (
                          <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 text-xs">
                            Best Match
                          </Badge>
                        )}
                        {result.already_owned && (
                          <Badge variant="outline" className="text-green-600 border-green-300 text-xs">
                            ✓ In Wallet
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{result.card.highlight}</p>

                      {/* Rewards breakdown */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {result.breakdown.slice(0, 4).map((b) => (
                          <span
                            key={b.category}
                            className="text-xs bg-slate-100 dark:bg-slate-800 rounded px-1.5 py-0.5"
                          >
                            {b.category}: {formatPoints(b.points)} pts
                          </span>
                        ))}
                      </div>

                      {/* Welcome bonus */}
                      {result.card.welcome_bonus.points > 0 && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1.5">
                          🎁 {formatPoints(result.card.welcome_bonus.points)} bonus pts after spending{" "}
                          {formatCurrency(result.card.welcome_bonus.spend_requirement)} in{" "}
                          {result.card.welcome_bonus.months} months
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {formatCurrency(result.annual_rewards_value)}
                    </p>
                    <p className="text-xs text-slate-500">annual rewards</p>
                    <p
                      className={`text-sm font-semibold mt-1 ${
                        result.net_value >= 0 ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      {result.net_value >= 0 ? "+" : ""}
                      {formatCurrency(result.net_value)} net
                    </p>
                    <p className="text-xs text-slate-400">
                      {result.card.annual_fee === 0 ? "No annual fee" : `${formatCurrency(result.card.annual_fee)}/yr`}
                    </p>
                  </div>
                </div>

                {/* Transfer partners */}
                {result.card.transfer_partners.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-xs text-slate-500 mb-1">Transfer partners:</p>
                    <div className="flex flex-wrap gap-1">
                      {result.card.transfer_partners.slice(0, 6).map((p) => (
                        <Badge key={p} variant="secondary" className="text-xs">{p}</Badge>
                      ))}
                      {result.card.transfer_partners.length > 6 && (
                        <Badge variant="secondary" className="text-xs">
                          +{result.card.transfer_partners.length - 6} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
