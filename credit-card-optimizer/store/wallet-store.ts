"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { WalletCard, SpendingProfile, UserPreferences, WalletState } from "@/lib/types";

const DEFAULT_SPENDING: SpendingProfile = {
  dining: 500,
  travel: 300,
  groceries: 400,
  gas: 150,
  streaming: 50,
  other: 600,
};

const DEFAULT_PREFERENCES: UserPreferences = {
  annual_fee_max: 550,
  preferred_rewards: ["any"],
  credit_score: "good",
};

export const useWalletStore = create<WalletState>()(
  persist(
    (set) => ({
      cards: [],
      spending: DEFAULT_SPENDING,
      preferences: DEFAULT_PREFERENCES,

      addCard: (card: WalletCard) =>
        set((state) => ({
          cards: state.cards.find((c) => c.card_id === card.card_id)
            ? state.cards
            : [...state.cards, card],
        })),

      removeCard: (card_id: string) =>
        set((state) => ({
          cards: state.cards.filter((c) => c.card_id !== card_id),
        })),

      updatePoints: (card_id: string, points: number) =>
        set((state) => ({
          cards: state.cards.map((c) =>
            c.card_id === card_id ? { ...c, points_balance: points } : c
          ),
        })),

      updateSpending: (spending: Partial<SpendingProfile>) =>
        set((state) => ({
          spending: { ...state.spending, ...spending },
        })),

      updatePreferences: (prefs: Partial<UserPreferences>) =>
        set((state) => ({
          preferences: { ...state.preferences, ...prefs },
        })),

      toggleBenefit: (card_id: string, benefit_name: string) =>
        set((state) => ({
          cards: state.cards.map((c) => {
            if (c.card_id !== card_id) return c;
            const used = c.used_benefits ?? [];
            const already = used.includes(benefit_name);
            return {
              ...c,
              used_benefits: already
                ? used.filter((b) => b !== benefit_name)
                : [...used, benefit_name],
            };
          }),
        })),
    }),
    { name: "cc-optimizer-wallet" }
  )
);
