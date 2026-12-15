
import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Paperclip,
  Bot,
  Mail,
  PenLine,
  CalendarClock,
  Loader2,
  User,
  X,
  FileSpreadsheet,
} from "lucide-react";
import { api } from "../services/api";

const QUICK_PROMPTS = [
  {
    icon: Mail,
    title: "Triage unread inbox",
    prompt: "Show my last 5 unread mails and summarise them",
  },
  {
    icon: PenLine,
    title: "Draft follow-up email",
    prompt:
      "Draft a polite follow-up email to ravi@example.com regarding our project update",
  },
  {
    icon: CalendarClock,
    title: "Schedule reminder (IST)",
    prompt:
      "Schedule a reminder email to team@example.com tomorrow at 9:00 AM IST",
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
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedBulk, setUploadedBulk] = useState(null);

  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Handle recipient file selection
  const handleFilePick = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedExtensions = [".xlsx", ".txt"];

    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      alert(
        "Unsupported file type. Please select an XLSX or TXT file."
      );
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    setUploadedBulk(null);

    e.target.value = "";
  };

  // Send message and process recipient upload
  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();

    if (!query || loading) return;

    const userMsg = {
      role: "user",
      content: query,
    };

    const conversationHistory = messages
      .slice(-20)
      .map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      let bulkUploadId = uploadedBulk?.upload_id || null;
      let uploadSummary = "";

      // Upload and validate selected recipient file
      if (selectedFile) {
        const uploadRes = await api.uploadChatBulkFile(selectedFile);

        bulkUploadId = uploadRes.upload_id;

        setUploadedBulk(uploadRes);
        setSelectedFile(null);

        uploadSummary =
          `Recipient file validated: ${uploadRes.file_name}\n` +
          `Valid recipients: ${uploadRes.valid_count}\n` +
          `Invalid or duplicate rows: ${uploadRes.invalid_count}`;
      }

      // Send chat message with validated upload ID
      const res = await api.chat(
        query,
        conversationHistory,
        bulkUploadId
      );

      const replyText =
        res.reply ||
        res.response ||
        res.message ||
        "Action completed.";

      const finalReply = uploadSummary
        ? `${uploadSummary}\n\n${replyText}`
        : replyText;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: finalReply,
        },
      ]);

      onActionSuccess?.();

    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err?.message ||
            "Could not reach MailMate agent backend.",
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
    <div className="mail-workspace mail-chat flex-1 flex flex-col min-h-0 bg-transparent">
      {mode === "full" && (
        <div className="h-14 px-5 border-b flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#e8f0fe] dark:bg-[#26364c] text-[#185abc] dark:text-[#aecbfa] flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">Agent Chat</h2>
              <p className="text-[11px] opacity-60">Mail actions and summaries</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-4 mail-list-scroll">
        {messages.length === 0 ? (
          <div
            className={`h-full flex flex-col justify-center ${
              mode === "full" ? "max-w-xl mx-auto" : ""
            }`}
          >
            <div className="mb-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e8f0fe] dark:bg-[#26364c] text-[#185abc] dark:text-[#aecbfa] text-[11px] font-semibold mb-3">
                <Bot className="w-3 h-3" />
                <span>Agent assistant</span>
              </div>

              <h2
                className={`${
                  mode === "full" ? "text-xl" : "text-sm"
                } font-semibold tracking-tight text-zinc-900 dark:text-zinc-100`}
              >
                What would you like to handle?
              </h2>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Search Zoho threads, generate executive drafts, or
                schedule IST reminders in natural language.
              </p>
            </div>

            <div
              className={`grid gap-2.5 ${
                mode === "full"
                  ? "grid-cols-1 sm:grid-cols-3"
                  : "grid-cols-1"
              }`}
            >
              {QUICK_PROMPTS.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.title}
                    onClick={() => sendMessage(item.prompt)}
                    className="quick-chat-card p-3.5 text-left transition-all group cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold group-hover:text-[#185abc] dark:group-hover:text-[#aecbfa]">
                      <span className="w-7 h-7 rounded-lg bg-[#f1f3f4] dark:bg-[#202329] flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="truncate">
                        {item.title}
                      </span>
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
          <div
            className={
              mode === "full"
                ? "max-w-2xl mx-auto space-y-3"
                : "space-y-3"
            }
          >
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
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      isUser
                        ? "bg-[#202124] dark:bg-[#3c4043] text-white"
                        : "bg-[#e8f0fe] dark:bg-[#26364c] text-[#185abc] dark:text-[#aecbfa]"
                    }`}
                  >
                    {isUser ? (
                      <User className="w-3.5 h-3.5" />
                    ) : (
                      <Bot className="w-3.5 h-3.5" />
                    )}
                  </div>

                  <div
                    className={`chat-bubble ${
                      isUser ? "user-bubble" : "assistant-bubble"
                    } px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed whitespace-pre-wrap max-w-[85%] ${
                      isUser
                        ? "bg-[#181725] dark:bg-[#5b46f6] text-white rounded-tr-md shadow-sm"
                        : "bg-white dark:bg-[#191824] border border-[#e8e5f2] dark:border-[#2d2a42] text-zinc-800 dark:text-zinc-200 rounded-tl-md shadow-sm"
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
                <span>Working on it...</span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="p-3.5 border-t bg-white dark:bg-[#181a20]">

        {/* Attachment preview */}
        {(selectedFile || uploadedBulk) && (
          <div
            className={`chat-attachment-wrap mb-2 ${
              mode === "full" ? "max-w-[860px] mx-auto" : ""
            }`}
          >
            <div className="chat-attachment-card flex items-center gap-3 px-3 py-2.5 rounded-xl">
              <span className="chat-attachment-icon w-9 h-9 rounded-lg flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="chat-attachment-name text-xs font-semibold truncate">
                  {selectedFile?.name || uploadedBulk?.file_name}
                </p>
                <p className="chat-attachment-status text-[10px] mt-0.5">
                  {uploadedBulk
                    ? `${uploadedBulk.valid_count} valid recipients · uploaded`
                    : "Recipient list · ready to attach"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setUploadedBulk(null);
                }}
                className="chat-attachment-remove w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition"
                title="Remove attachment"
                aria-label="Remove attachment"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className={`${
            mode === "full" ? "max-w-[860px] mx-auto" : ""
          } flex items-center gap-2.5 px-3 py-2 rounded-xl transition`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.txt"
            onChange={handleFilePick}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-8 h-8 rounded-lg text-zinc-500 hover:text-[#185abc] hover:bg-[#e8f0fe] dark:hover:text-[#aecbfa] dark:hover:bg-[#26364c] flex items-center justify-center transition cursor-pointer"
            title="Attach recipient file"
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
            className="w-9 h-9 rounded-full bg-[#1a73e8] hover:bg-[#155cc1] disabled:opacity-40 text-white inline-flex items-center justify-center transition cursor-pointer"
          >
            <Send className="w-3 h-3" />
          </button>
        </form>
      </div>
    </div>
  );
}
