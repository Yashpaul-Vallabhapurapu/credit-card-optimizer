import { streamTravelHacks } from "@/lib/claude";
import { getAllCards } from "@/lib/recommendation-engine";
import { WalletCard, SpendingProfile } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { message, walletCards, spending } = (await req.json()) as {
    message: string;
    walletCards: WalletCard[];
    spending: SpendingProfile;
  };

  if (!message?.trim()) {
    return new Response("Missing message", { status: 400 });
  }

  const allCards = getAllCards();

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamTravelHacks(message, walletCards, allCards, spending)) {
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (err) {
        console.error("Travel hacks stream error:", err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
      "Cache-Control": "no-cache",
    },
  });
}
