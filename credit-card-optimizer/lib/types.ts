export interface Card {
  id: string;
  name: string;
  issuer: "chase" | "amex" | "citi" | "capital_one" | "discover";
  annual_fee: number;
  points_currency: "UR" | "MR" | "TYP" | "miles" | "cash_back";
  rewards_rates: {
    dining: number;
    travel: number;
    groceries: number;
    gas: number;
    streaming: number;
    other: number;
    rotating_quarterly?: number;
    shipping?: number;
    advertising?: number;
  };
  welcome_bonus: {
    points: number;
    spend_requirement: number;
    months: number;
  };
  transfer_partners: string[];
  benefits: {
    name: string;
    annual_value: number;
    frequency: "annual" | "monthly";
  }[];
  credit_score_required: "excellent" | "good" | "fair";
  point_value_cpp: number;
  category_icon: string;
  highlight: string;
}

export interface SpendingProfile {
  dining: number;
  travel: number;
  groceries: number;
  gas: number;
  streaming: number;
  other: number;
}

export interface WalletCard {
  card_id: string;
  points_balance: number;
  open_date: string;
  used_benefits: string[];
}

export interface UserPreferences {
  annual_fee_max: number;
  preferred_rewards: string[];
  credit_score: "excellent" | "good" | "fair";
}

export interface WalletState {
  cards: WalletCard[];
  spending: SpendingProfile;
  preferences: UserPreferences;
  addCard: (card: WalletCard) => void;
  removeCard: (card_id: string) => void;
  updatePoints: (card_id: string, points: number) => void;
  updateSpending: (spending: Partial<SpendingProfile>) => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  toggleBenefit: (card_id: string, benefit_name: string) => void;
}

export interface CardScore {
  card: Card;
  score: number;
  annual_rewards_value: number;
  net_value: number;
  breakdown: { category: string; points: number; value: number }[];
  already_owned: boolean;
}
