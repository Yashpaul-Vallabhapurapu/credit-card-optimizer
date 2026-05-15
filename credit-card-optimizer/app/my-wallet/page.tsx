"use client";

import { useState } from "react";
import { useWalletStore } from "@/lib/store";
import { getAllCards } from "@/lib/recommendation-engine";
import { calculatePointsValue, calculateWalletTotalValue, formatCurrency, formatPoints } from "@/lib/point-calculator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { WalletCard } from "@/lib/types";

export default function MyWallet() {
  const { cards: walletCards, addCard, removeCard, updatePoints } = useWalletStore();
  const allCards = getAllCards();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingPoints, setEditingPoints] = useState<Record<string, string>>({});

  const totalValue = calculateWalletTotalValue(walletCards, allCards);

  const unownedCards = allCards.filter(
    (c) => !walletCards.some((wc) => wc.card_id === c.id)
  );

  const handleAdd = (cardId: string) => {
    const newCard: WalletCard = {
      card_id: cardId,
      points_balance: 0,
      open_date: new Date().toISOString().split("T")[0],
      used_benefits: [],
    };
    addCard(newCard);
  };

  const handlePointsBlur = (card_id: string) => {
    const raw = editingPoints[card_id];
    if (raw === undefined) return;
    const parsed = parseInt(raw.replace(/,/g, ""), 10);
    if (!isNaN(parsed) && parsed >= 0) {
      updatePoints(card_id, parsed);
    }
    setEditingPoints((prev) => {
      const next = { ...prev };
      delete next[card_id];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Wallet</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Track your cards and points balances
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>+ Add Card</Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Cards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{walletCards.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Portfolio Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatCurrency(totalValue)}</div>
            <p className="text-xs text-slate-500 mt-1">estimated at current CPP</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Annual Fees</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {formatCurrency(
                walletCards.reduce((sum, wc) => {
                  const card = allCards.find((c) => c.id === wc.card_id);
                  return sum + (card?.annual_fee ?? 0);
                }, 0)
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">total per year</p>
          </CardContent>
        </Card>
      </div>

      {/* Card list */}
      {walletCards.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-slate-400">
            <p className="text-5xl mb-3">💳</p>
            <p className="font-medium">No cards in your wallet yet</p>
            <p className="text-sm mt-1">Add your credit cards to track points and benefits</p>
            <Button className="mt-4" onClick={() => setShowAddDialog(true)}>
              Add Your First Card
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {walletCards.map((wc) => {
            const card = allCards.find((c) => c.id === wc.card_id);
            if (!card) return null;
            const value = calculatePointsValue(wc.points_balance, card.points_currency as "UR" | "MR" | "TYP" | "miles" | "cash_back");
            const isEditing = editingPoints[wc.card_id] !== undefined;

            return (
              <Card key={wc.card_id}>
                <CardContent className="pt-4">
                  <div className="flex items-start gap-4">
                    <span className="text-3xl">{card.category_icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{card.name}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <Badge variant="secondary">{card.issuer.toUpperCase()}</Badge>
                            <Badge variant="outline">{card.points_currency}</Badge>
                            <span className="text-xs text-slate-500">
                              {card.annual_fee === 0 ? "No annual fee" : `${formatCurrency(card.annual_fee)}/yr`}
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950 shrink-0"
                          onClick={() => removeCard(wc.card_id)}
                        >
                          Remove
                        </Button>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-slate-500">Points Balance</Label>
                          <Input
                            className="mt-1 font-mono"
                            value={
                              isEditing
                                ? editingPoints[wc.card_id]
                                : formatPoints(wc.points_balance)
                            }
                            onFocus={() =>
                              setEditingPoints((p) => ({
                                ...p,
                                [wc.card_id]: wc.points_balance.toString(),
                              }))
                            }
                            onChange={(e) =>
                              setEditingPoints((p) => ({
                                ...p,
                                [wc.card_id]: e.target.value,
                              }))
                            }
                            onBlur={() => handlePointsBlur(wc.card_id)}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-slate-500">Estimated Value</Label>
                          <div className="mt-1 h-10 flex items-center px-3 rounded-md border bg-slate-50 dark:bg-slate-900">
                            <span className="font-semibold text-green-600">{formatCurrency(value)}</span>
                            <span className="text-xs text-slate-400 ml-1.5">at {card.point_value_cpp}¢/pt</span>
                          </div>
                        </div>
                      </div>

                      {/* Card highlight */}
                      <p className="text-xs text-slate-500 mt-3">{card.highlight}</p>

                      {/* Transfer partners */}
                      {card.transfer_partners.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {card.transfer_partners.map((p) => (
                            <Badge key={p} variant="secondary" className="text-xs">{p}</Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add card dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add a Card</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            {unownedCards.length === 0 ? (
              <p className="text-slate-500 text-center py-8">You already have all available cards!</p>
            ) : (
              unownedCards.map((card) => (
                <div
                  key={card.id}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{card.category_icon}</span>
                    <div>
                      <p className="text-sm font-medium">{card.name}</p>
                      <p className="text-xs text-slate-500">
                        {card.annual_fee === 0 ? "No fee" : `${formatCurrency(card.annual_fee)}/yr`}
                        {" · "}
                        {card.points_currency}
                        {" · "}
                        {card.credit_score_required} credit
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      handleAdd(card.id);
                      setShowAddDialog(false);
                    }}
                  >
                    Add
                  </Button>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
