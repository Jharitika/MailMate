import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Paperclip,
  Send,
  Mail,
  CalendarClock,
  FileText,
  ArrowRight,
  Bot,
} from "lucide-react";
import { api } from "../services/api";

const STARTER_CARDS = [
  {
    icon: Mail,
    title: "Triage Unread Inbox",
    prompt: "Show my last 5 unread mails and summarise them",
  },
  {
    icon: FileText,
    title: "Draft Professional Mail",
    prompt: "Draft a polite follow-up email to ravi@example.com regarding our project meeting",
  },
  {
    icon: CalendarClock,
    title: "Schedule in IST",
    prompt: "Schedule a reminder email to team@example.com tomorrow at 9:00 AM",
  },
];

export default function ChatPanel({
  messages,
  setMessages,
  mode = "sidebar", // "full" | "sidebar"
  onActionSuccess,
  onNavigate,
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendPrompt = async (promptText) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const updatedHistory = [...messages, { role: "user", content: trimmed }];
    setMessages(updatedHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await api.chat(trimmed, updatedHistory);
      setMessages([
        ...updatedHistory,
        {
          role: "assistant",
          content: res.reply,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      if (onActionSuccess) onActionSuccess();
    } catch (err) {
      setMessages([
        ...updatedHistory,
        {
          role: "assistant",
          content: `Action failed: ${err.message}`,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const isFull = mode === "full";

  return (
    <section
      className={`${
        isFull
          ? "flex-1 flex flex-col bg-saas-grid min-w-0"
          : "w-96 border-l border-slate-200/90 bg-slate-50/95 flex flex-col shrink-0"
      } h-full`}
    >
      {/* Docked Sidebar Copilot Header */}
      {!isFull && (
        <div className="px-4 py-3 bg-white border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div>
              <h2 className="font-bold text-xs text-slate-900">MailMate Copilot</h2>
              <p className="text-[10px] text-slate-400">Instant Zoho execution</p>
            </div>
          </div>
          <button
            onClick={() => setMessages([])}
            className="text-[11px] font-medium text-slate-400 hover:text-slate-700 px-2 py-1 rounded-lg hover:bg-slate-100"
          >
            Clear
          </button>
        </div>
      )}

      {/* Conversation Stream */}
      <div className={`flex-1 overflow-y-auto ${isFull ? "p-6 md:p-8" : "p-4"}`}>
        <div className={`${isFull ? "max-w-3xl mx-auto" : ""} space-y-5`}>
          {messages.length === 0 && (
            <div className="py-8 space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/20">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  How can MailMate help today?
                </h2>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Manage your Zoho Mail inbox, compose drafts, schedule reminders in IST, or launch personalised bulk campaigns using natural language.
                </p>
              </div>

              <div className={`grid ${isFull ? "grid-cols-1 md:grid-cols-3" : "grid-cols-1"} gap-3`}>
                {STARTER_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.title}
                      onClick={() => sendPrompt(card.prompt)}
                      className="saas-card saas-card-hover text-left p-4 rounded-2xl space-y-2 group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="text-xs font-bold text-slate-800">{card.title}</div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                        "{card.prompt}"
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {messages.map((m, idx) => {
            const isUser = m.role === "user";
            return (
              <div
                key={idx}
                className={`flex items-start gap-3 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`rounded-2xl text-[13px] leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? "bg-slate-900 text-white px-4 py-3 max-w-[78%] rounded-br-sm shadow-sm"
                      : m.isError
                      ? "bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3.5 max-w-[85%]"
                      : "saas-card text-slate-800 px-4 py-3.5 max-w-[85%] rounded-bl-sm"
                  }`}
                >
                  {m.content}

                  {/* Contextual Deep Links */}
                  {!isUser && !m.isError && onNavigate && (
                    <div className="flex flex-wrap gap-2 mt-2.5 empty:hidden">
                      {m.content.toLowerCase().includes("scheduled") && (
                        <button
                          onClick={() => onNavigate("scheduled")}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg hover:bg-indigo-100 transition"
                        >
                          <span>View Scheduled Queue</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      {m.content.toLowerCase().includes("draft") && (
                        <button
                          onClick={() => onNavigate("drafts")}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg hover:bg-indigo-100 transition"
                        >
                          <span>Open Zoho Drafts</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="saas-card px-4 py-3 rounded-2xl flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce" />
                <span className="text-xs text-slate-500 ml-1.5 font-medium">
                  Executing Zoho action...
                </span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Floating Command Composer */}
      <div className={`${isFull ? "px-6 pb-5 pt-2" : "p-3"} bg-gradient-to-t from-slate-100/90 via-slate-100/60 to-transparent`}>
        <form
          onSubmit={handleSubmit}
          className={`${isFull ? "max-w-3xl mx-auto" : ""} saas-card rounded-2xl p-2 flex items-center gap-2 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 transition`}
        >
          <button
            type="button"
            onClick={() => onNavigate && onNavigate("bulk")}
            title="Upload Bulk Recipient List"
            className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='Command MailMate... (e.g. "Send meeting notes to ravi@example.com")'
            className="flex-1 bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
          />

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-40 shadow-sm shadow-indigo-600/20 transition"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </section>
  );
}