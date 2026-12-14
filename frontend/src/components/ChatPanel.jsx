import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Paperclip,
  Sparkles,
  Mail,
  FileEdit,
  Clock,
  Loader2,
  User,
} from "lucide-react";
import { api } from "../services/api";

const QUICK_PROMPTS = [
  {
    icon: Mail,
    title: "Triage unread inbox",
    prompt: "Show my last 5 unread mails and summarise them",
  },
  {
    icon: FileEdit,
    title: "Draft follow-up email",
    prompt: "Draft a polite follow-up email to ravi@example.com regarding our project update",
  },
  {
    icon: Clock,
    title: "Schedule reminder (IST)",
    prompt: "Schedule a reminder email to team@example.com tomorrow at 9:00 AM IST",
  },
];

export default function ChatPanel({
  mode = "sidebar",
  messages,
  setMessages,
  onActionSuccess,
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const userMsg = { role: "user", content: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.chat(query);
      const replyText =
        res.reply || res.response || res.message || "Action completed.";
      setMessages((prev) => [...prev, { role: "assistant", content: replyText }]);
      onActionSuccess?.();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: err?.message || "Could not reach MailMate agent backend.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-transparent">
      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div
            className={`h-full flex flex-col justify-center ${
              mode === "full" ? "max-w-xl mx-auto" : ""
            }`}
          >
            <div className="mb-4">
              <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold mb-2">
                <Sparkles className="w-3 h-3" />
                <span>AI Mail Assistant</span>
              </div>
              <h2
                className={`${
                  mode === "full" ? "text-xl" : "text-sm"
                } font-semibold tracking-tight text-zinc-900 dark:text-zinc-100`}
              >
                What would you like to handle?
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Search Zoho threads, generate executive drafts, or schedule IST reminders in natural language.
              </p>
            </div>

            <div
              className={`grid gap-2 ${
                mode === "full" ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1"
              }`}
            >
              {QUICK_PROMPTS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.title}
                    onClick={() => sendMessage(item.prompt)}
                    className="p-3 rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 hover:border-indigo-400 dark:hover:border-indigo-500/60 text-left transition group cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      <Icon className="w-3.5 h-3.5 text-zinc-400 group-hover:text-indigo-500 shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                      {item.prompt}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className={mode === "full" ? "max-w-2xl mx-auto space-y-3" : "space-y-3"}>
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-2.5 ${
                    isUser ? "flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                      isUser
                        ? "bg-zinc-900 dark:bg-zinc-700 text-white"
                        : "bg-indigo-600 text-white"
                    }`}
                  >
                    {isUser ? (
                      <User className="w-3.5 h-3.5" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div
                    className={`px-3 py-2 rounded-xl text-xs leading-relaxed whitespace-pre-wrap max-w-[85%] ${
                      isUser
                        ? "bg-zinc-900 dark:bg-zinc-800 text-white"
                        : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-zinc-500 px-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                <span>Running tool workflow...</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input Composer */}
      <div className="p-3 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-950/40">
        <form
          onSubmit={handleSubmit}
          className={`${
            mode === "full" ? "max-w-2xl mx-auto" : ""
          } flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus-within:border-indigo-500 focus-within:bg-white dark:focus-within:bg-zinc-950 transition`}
        >
          <button
            type="button"
            className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition"
            title="Attach context"
          >
            <Paperclip className="w-3.5 h-3.5" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask MailMate to send, summarize, or schedule..."
            className="flex-1 bg-transparent text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="h-7 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-medium inline-flex items-center gap-1 transition cursor-pointer"
          >
            <Send className="w-3 h-3" />
          </button>
        </form>
      </div>
    </div>
  );
}