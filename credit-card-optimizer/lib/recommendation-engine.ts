import cards from "@/data/cards.json";
import { Card, CardScore, SpendingProfile, UserPreferences } from "./types";

const CATEGORY_LABELS: Record<string, string> = {
  dining: "Dining",
  travel: "Travel",
  groceries: "Groceries",
  gas: "Gas",
  streaming: "Streaming",
  other: "Other",
};

export function scoreCard(
  card: Card,
  spending: SpendingProfile,
  owned_ids: string[]
): CardScore {
  const breakdown: { category: string; points: number; value: number }[] = [];
  let total_points = 0;

  const categories = ["dining", "travel", "groceries", "gas", "streaming", "other"] as const;

  for (const cat of categories) {
    const monthly_spend = spending[cat] ?? 0;
    const rate = card.rewards_rates[cat] ?? 1;
    const annual_points = monthly_spend * rate * 12;
    const value = (annual_points * card.point_value_cpp) / 100;
    total_points += annual_points;
    breakdown.push({
      category: CATEGORY_LABELS[cat],
      points: annual_points,
      value,
    });
  }

  const annual_rewards_value = breakdown.reduce((sum, b) => sum + b.value, 0);
  const net_value = annual_rewards_value - card.annual_fee;

  return {
    card,
    score: net_value,
    annual_rewards_value,
    net_value,
    breakdown: breakdown.filter((b) => b.points > 0),
    already_owned: owned_ids.includes(card.id),
  };
}

export function getRecommendations(
  spending: SpendingProfile,
  preferences: UserPreferences,
  owned_ids: string[]
): CardScore[] {
  const creditOrder = { excellent: 3, good: 2, fair: 1 };
  const userCreditLevel = creditOrder[preferences.credit_score] ?? 2;

  return (cards as Card[])
    .filter((card) => {
      if (card.annual_fee > preferences.annual_fee_max) return false;
      if (creditOrder[card.credit_score_required] > userCreditLevel) return false;
      if (
        preferences.preferred_rewards.length > 0 &&
        !preferences.preferred_rewards.includes("any") &&
        !preferences.preferred_rewards.some((r) =>
          card.points_currency.toLowerCase().includes(r.toLowerCase()) ||
          (r === "travel" && card.transfer_partners.length > 0) ||
          (r === "cash_back" && card.points_currency === "cash_back")
        )
      ) {
        return false;
      }
      return true;
    })
    .map((card) => scoreCard(card as Card, spending, owned_ids))
    .sort((a, b) => b.net_value - a.net_value);
}

export function getAllCards(): Card[] {
  return cards as Card[];
}
