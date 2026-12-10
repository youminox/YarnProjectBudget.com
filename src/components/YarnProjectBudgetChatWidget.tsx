"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { detectUserAmazonRegion } from "@/lib/amazon";
import { CHAT_ENDPOINT } from "@/lib/constants";

const STORAGE_VISITOR_KEY = "ypb_chat_visitor_v1";
const STORAGE_SESSION_KEY = "ypb_chat_session_v1";
const STORAGE_MESSAGES_KEY = "ypb_chat_messages_v1";

interface ChatProductCard {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  amazonUrl: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendedProducts?: ChatProductCard[];
  suggestedOptions?: string[];
}

const INITIAL_QUICK_OPTIONS = [
  "Convert 1,400 yards into 220-yd vs 364-yd skeins",
  "How do I adjust yardage from my gauge swatch?",
  "Compare acrylic vs merino budget for a blanket",
  "Best 10 oz yarn ball winder for 100g hanks",
];

export default function YarnProjectBudgetChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isEnabled, setIsEnabled] = useState(true);
  const [visitorId, setVisitorId] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      let vid = localStorage.getItem(STORAGE_VISITOR_KEY);
      if (!vid) {
        vid = `ypb_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        localStorage.setItem(STORAGE_VISITOR_KEY, vid);
      }
      setVisitorId(vid);

      const savedSession = localStorage.getItem(STORAGE_SESSION_KEY);
      if (savedSession) setSessionId(savedSession);

      const savedMsgs = localStorage.getItem(STORAGE_MESSAGES_KEY);
      if (savedMsgs) {
        const parsed = JSON.parse(savedMsgs);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch {
      // ignore storage errors
    }

    fetch(`${CHAT_ENDPOINT}?mode=config`)
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg.is_enabled === false) setIsEnabled(false);
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            content:
              cfg.welcome_message ||
              "Hi! Share your pattern's required yards/meters and the skein length of your substitute yarn—I will calculate exact whole skeins, gauge swatch adjustments, and total cost.",
            suggestedOptions: INITIAL_QUICK_OPTIONS,
          },
        ]);
      })
      .catch(() => {
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            content:
              "Hi! Share your pattern's required yardage and substitute yarn skein length, and I will calculate exact whole skeins and project cost.",
            suggestedOptions: INITIAL_QUICK_OPTIONS,
          },
        ]);
      });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    try {
      if (messages.length > 0) {
        localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages.slice(-20)));
      }
    } catch {
      // ignore
    }
  }, [messages]);

  const trackProductClick = (p: ChatProductCard) => {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "click",
        session_id: sessionId,
        visitor_id: visitorId,
        product_id: p.id,
        product_title: p.title,
        amazon_url: p.amazonUrl,
        page_url: typeof window !== "undefined" ? window.location.pathname : "/",
      }),
    }).catch(() => {});
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setIsLoading(true);

    try {
      const region = detectUserAmazonRegion();
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          message: trimmed,
          visitor_id: visitorId,
          session_id: sessionId,
          region,
          page_url: typeof window !== "undefined" ? window.location.pathname : "/",
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (data.session_id && data.session_id !== sessionId) {
        setSessionId(data.session_id);
        try {
          localStorage.setItem(STORAGE_SESSION_KEY, data.session_id);
        } catch {
          // ignore
        }
      }

      const botMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: "assistant",
        content:
          data.reply ||
          "Divide your total pattern yardage (plus a 10% gauge buffer) by the substitute yarn's yards per skein, then round up to whole skeins.",
        recommendedProducts: Array.isArray(data.recommended_products)
          ? data.recommended_products
          : [],
        suggestedOptions: Array.isArray(data.suggested_options) ? data.suggested_options : [],
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          content:
            "Connection hiccup—please try again or use our free Yarn Substitution & Budget Calculator at the top of the homepage.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  if (!isEnabled) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Yarn Substitution Assistant"
          className="flex items-center gap-2.5 rounded-full bg-[#1C2430] px-4 py-3 text-xs font-semibold text-white shadow-xl hover:bg-[#B84A27] transition-colors"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span>Yarn &amp; Skein AI Chat</span>
        </button>
      ) : (
        <div className="flex h-[520px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#1C2430] px-4 py-3 text-white">
            <div>
              <div className="font-display text-sm font-bold">YarnProjectBudget AI</div>
              <div className="text-[11px] text-stone-300">
                Yarn Substitution &amp; Skein Math (EN)
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="rounded-lg px-2 py-1 text-xs font-semibold text-stone-300 hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF7F2] p-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#B84A27] text-white"
                      : "border border-stone-200 bg-white text-[#1C2430]"
                  }`}
                >
                  {m.content}
                </div>

                {m.recommendedProducts && m.recommendedProducts.length > 0 && (
                  <div className="mt-2 w-[92%] space-y-2">
                    {m.recommendedProducts.map((p) => (
                      <a
                        key={p.id}
                        href={p.amazonUrl}
                        target="_blank"
                        rel="nofollow sponsored"
                        onClick={() => trackProductClick(p)}
                        className="block rounded-xl border border-stone-200 bg-white p-2.5 hover:border-[#B84A27] transition-colors"
                      >
                        <span className="inline-block rounded bg-[#E8F2EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#2F6B55]">
                          {p.badge}
                        </span>
                        <div className="mt-1 font-semibold text-[#1C2430]">{p.title}</div>
                        <div className="mt-0.5 text-[11px] text-[#526071]">{p.subtitle}</div>
                        <div className="mt-1 text-[11px] font-semibold text-[#B84A27]">
                          View on Amazon →
                        </div>
                      </a>
                    ))}
                  </div>
                )}

                {m.suggestedOptions && m.suggestedOptions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.suggestedOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => sendMessage(opt)}
                        className="rounded-full border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-[#1C2430] hover:border-[#2F6B55] hover:bg-[#E8F2EE]"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="text-[11px] italic text-[#526071]">
                Calculating whole skeins and budget...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-stone-200 bg-white p-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about yarn swaps, skeins, or gauge..."
              className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs text-[#1C2430] focus:border-[#B84A27] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="rounded-xl bg-[#2F6B55] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#245543] disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
