"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bot,
  ExternalLink,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type { ChatMessage } from "@/types/support";

const QUICK_QUESTIONS = [
  "Gợi ý giúp mình vài món bánh ăn vặt nhẹ nhàng cho giờ học.",
  "Bánh nào ít đường nhất?",
  "Bánh hạt eat-clean bao nhiêu calo?",
  "Bánh làm trong ngày hay có sẵn vậy?",
];

export default function SupportChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Chào bạn! Mình là trợ lý AI của Virgo ULSA 🧁. Bạn cần tư vấn chọn bánh, xem calo/dị ứng, hay kiểm tra chính sách đổi trả?",
      timestamp: new Date().toISOString(),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      const replyText =
        data?.reply ||
        "Xin lỗi bạn, mình chưa kịp phản hồi. Bạn nhắn qua Messenger của tiệm để được hỗ trợ ngay nhé!";

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          content: replyText,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Kết nối tạm gián đoạn, bạn có thể nhắn trực tiếp qua Messenger hoặc gửi Ticket tại trang Chăm sóc khách hàng nhé!",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      {isOpen && (
        <div className="mb-3 flex h-[480px] w-[calc(100vw-2rem)] max-w-[370px] flex-col overflow-hidden rounded-3xl border border-[#FFB5A7]/40 bg-[#FFFBF5] shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#FF758F] to-[#FF8FA3] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/20">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-sm font-bold leading-tight">
                  Trợ lý Virgo ULSA
                </p>
                <p className="text-[11px] text-white/90">
                  Tư vấn bánh, calo &amp; CSKH 24/7
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Đóng hộp chat"
              className="rounded-full p-1.5 transition hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto p-3.5 text-xs"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-xs ${
                    msg.role === "user"
                      ? "rounded-br-sm bg-[#FF758F] text-white"
                      : "rounded-bl-sm border border-[#FFB5A7]/30 bg-white text-[#4A3525]"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm border border-[#FFB5A7]/30 bg-white px-3.5 py-2 text-[#7D5A44]">
                  Đang tìm câu trả lời cho bạn...
                </div>
              </div>
            )}

            {/* Quick replies */}
            {messages.length <= 2 && !loading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-[#FFB5A7]/50 bg-[#FFF6EA] px-2.5 py-1 text-[11px] font-semibold text-[#4A3525] transition hover:bg-[#FFE5EC] hover:text-[#C9184A]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Handoff strip */}
          <div className="flex items-center justify-between border-t border-[#FFB5A7]/20 bg-[#FFF6EA] px-3 py-1.5 text-[11px]">
            <Link
              href="/cham-soc-khach-hang"
              onClick={() => setIsOpen(false)}
              className="font-bold text-[#FF758F] hover:underline"
            >
              Mở cổng CSKH →
            </Link>
            <div className="flex items-center gap-2">
              <a
                href="https://m.me/virgoulsabakery"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#7D5A44] hover:text-[#FF758F]"
              >
                <MessageCircle className="h-3 w-3" />
                Messenger
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#FFB5A7]/30 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về bánh, calo, đổi trả..."
              className="flex-1 rounded-full bg-[#FFF6EA] px-3.5 py-2 text-xs text-[#4A3525] placeholder:text-[#7D5A44]/60 focus:outline-none focus:ring-2 focus:ring-[#FF758F]/40"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Gửi tin nhắn"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF758F] text-white transition hover:bg-[#ff5c7c] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF758F] to-[#FF8FA3] px-4 py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-105 active:scale-95"
      >
        <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
        <span className="hidden sm:inline">Hỏi Trợ Lý AI</span>
      </button>
    </div>
  );
}
