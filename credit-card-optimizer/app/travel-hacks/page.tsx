"use client";

import { useState, useRef, useEffect } from "react";
import { useWalletStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const STARTER_PROMPTS = [
  "What's the best way to use my points for a business class flight to Europe?",
  "How do I book Hyatt hotels for maximum value?",
  "What's the Chase Sapphire Reserve $300 travel credit strategy?",
  "How do I get the most out of Air France Flying Blue promo awards?",
  "Explain the British Airways Avios short-haul sweet spot",
  "What's the best use of Amex MR points right now?",
];

export default function TravelHacks() {
  const { cards: walletCards, spending } = useWalletStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const assistantMsg: Message = { role: "assistant", content: "" };
    setMessages((prev) => [...prev, assistantMsg]);

    try {
      const res = await fetch("/api/travel-hacks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, walletCards, spending }),
      });

      if (!res.ok || !res.body) {
        throw new Error("API error");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            content: updated[updated.length - 1].content + chunk,
          };
          return updated;
        });
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          content: "Sorry, something went wrong. Make sure ANTHROPIC_API_KEY is set.",
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Travel Hacks AI</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Ask Claude anything about maximizing your credit card points for travel
        </p>
      </div>

      {/* Wallet context badge */}
      {walletCards.length > 0 ? (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className="text-xs text-slate-500">AI knows your wallet:</span>
          {walletCards.slice(0, 4).map((wc) => (
            <Badge key={wc.card_id} variant="secondary" className="text-xs">
              {wc.card_id.split("-").slice(1).join(" ")}
            </Badge>
          ))}
          {walletCards.length > 4 && (
            <Badge variant="secondary" className="text-xs">+{walletCards.length - 4} more</Badge>
          )}
        </div>
      ) : (
        <p className="text-xs text-amber-600 dark:text-amber-400 mb-4">
          ⚠️ No cards in wallet — add cards for personalized advice
        </p>
      )}

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.length === 0 && (
          <div className="space-y-4">
            <Card className="bg-slate-50 dark:bg-slate-900 border-dashed">
              <CardContent className="pt-5 pb-4 text-center">
                <p className="text-4xl mb-2">✈️</p>
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  Your personal travel hacking advisor
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Ask about sweet spots, transfer partners, booking strategies, and more
                </p>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="text-left p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900 text-sm text-slate-600 dark:text-slate-400 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                msg.role === "user"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-br-sm"
                  : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-bl-sm text-slate-800 dark:text-slate-200"
              }`}
            >
              {msg.content ? (
                <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
              ) : (
                <div className="flex gap-1 items-center py-1">
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:300ms]" />
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
        <Input
          placeholder="Ask about travel hacks, sweet spots, transfers..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
          disabled={loading}
          className="flex-1"
        />
        <Button onClick={() => sendMessage(input)} disabled={loading || !input.trim()}>
          {loading ? "..." : "Send"}
        </Button>
      </div>
    </div>
  );
}
