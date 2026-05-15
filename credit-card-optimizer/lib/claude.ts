import Anthropic from "@anthropic-ai/sdk";
import { Card, WalletCard, SpendingProfile } from "./types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function* streamTravelHacks(
  userMessage: string,
  walletCards: WalletCard[],
  allCards: Card[],
  spending: SpendingProfile
): AsyncGenerator<string> {
  const ownedCards = walletCards
    .map((wc) => {
      const card = allCards.find((c) => c.id === wc.card_id);
      if (!card) return null;
      return `- ${card.name} (${card.points_currency}): ${wc.points_balance.toLocaleString()} points`;
    })
    .filter(Boolean)
    .join("\n");

  const spendingSummary = Object.entries(spending)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `  ${k}: $${v}/month`)
    .join("\n");

  const systemPrompt = `You are a credit card rewards expert and travel hacker. You help users maximize their credit card points and travel benefits.

User's current credit card wallet:
${ownedCards || "No cards added yet"}

Monthly spending profile:
${spendingSummary || "No spending profile set"}

Provide specific, actionable advice. Include:
- Exact point amounts and transfer partners when relevant
- Sweet spot redemptions (routes, hotels, award rates)
- Step-by-step booking guidance when asked
- Current best practices and known sweet spots
- Honest assessment of tradeoffs

Be conversational but precise. Use concrete numbers. Avoid vague advice.`;

  const stream = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
    stream: true,
  });

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      yield event.delta.text;
    }
  }
}
