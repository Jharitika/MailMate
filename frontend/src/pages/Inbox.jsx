import React, { useEffect, useState, useRef } from "react";
import {
  RefreshCw,
  Send,
  X,
  CheckCircle2,
  AlertCircle,
  Search,
  MailOpen,
  Plus,
  Clock,
  Sparkles,
  FileEdit,
} from "lucide-react";
import { api } from "../services/api";
import EmailCard from "../components/EmailCard";

export default function Inbox({
  externalKeyword = "",
  onCountsChange,
  onRunCopilotPrompt,
}) {
  const [tab, setTab] = useState("inbox");
  const [emails, setEmails] = useState([]);
  const [sentLogs, setSentLogs] = useState([]);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [keyword, setKeyword] = useState(externalKeyword);
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(false);
  const [replying, setReplying] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);
  const replyInputRef = useRef(null);

  useEffect(() => {
    setKeyword(externalKeyword);
  }, [externalKeyword]);

  const showBanner = (type, text) => {
    setStatusBanner({ type, text });
    setTimeout(() => setStatusBanner(null), 3500);
  };

  const loadInbox = async () => {
    setLoading(true);
    try {
      // Fetch up to 50 emails so "All" shows full inbox history
      const res = await api.getInbox(unreadOnly, keyword, 50);
      const list = res.emails || [];
      setEmails(list);
      if (onCountsChange) {
        onCountsChange((prev) => ({
          ...prev,
          unread: list.filter((e) => e.unread).length,
        }));
      }
    } catch (e) {
      showBanner("error", e.message || "Failed to sync Zoho Inbox.");
    } finally {
      setLoading(false);
    }
  };

  const loadSentLogs = async () => {
    setLoading(true);
    try {
      const res = await api.getSentLog();
      setSentLogs(res.logs || []);
    } catch (e) {
      showBanner("error", e.message || "Failed to fetch sent logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "inbox") loadInbox();
    else loadSentLogs();
  }, [tab, unreadOnly]);

  const handleOpenMail = async (mail) => {
    try {
      const detail = await api.readEmail(mail.uid, "INBOX");
      setSelected(detail);
      setEmails((prev) =>
        prev.map((item) =>
          item.uid === mail.uid ? { ...item, unread: false } : item
        )
      );
    } catch (e) {
      showBanner("error", e.message || "Could not open message.");
    }
  };

  // Superhuman-style Keyboard Triage (J = Next, K = Prev, R = Reply, Esc = Close)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tab !== "inbox") return;

      if (e.key.toLowerCase() === "j" && emails.length > 0) {
        e.preventDefault();
        const currentIdx = emails.findIndex((m) => m.uid === selected?.uid);
        const nextMail = emails[(currentIdx + 1) % emails.length];
        if (nextMail) handleOpenMail(nextMail);
      } else if (e.key.toLowerCase() === "k" && emails.length > 0) {
        e.preventDefault();
        const currentIdx = emails.findIndex((m) => m.uid === selected?.uid);
        const prevMail =
          emails[(currentIdx - 1 + emails.length) % emails.length];
        if (prevMail) handleOpenMail(prevMail);
      } else if (e.key.toLowerCase() === "r" && selected) {
        e.preventDefault();
        replyInputRef.current?.focus();
      } else if (e.key === "Escape" && selected) {
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [emails, selected, tab]);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selected) return;
    setReplying(true);
    try {
      await api.replyEmail(selected.uid, replyText);
      setReplyText("");
      showBanner("success", "Reply delivered in thread.");
    } catch (err) {
      showBanner("error", err.message || "Failed to send reply.");
    } finally {
      setReplying(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden bg-white dark:bg-[#13121b]">
      {/* Inline Status Notification */}
      {statusBanner && (
        <div
          className={`px-4 py-2 text-xs font-medium flex items-center justify-between border-b shrink-0 ${
            statusBanner.type === "error"
              ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-200 border-rose-200 dark:border-rose-900"
              : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-200 border-emerald-200 dark:border-emerald-900"
          }`}
        >
          <span>{statusBanner.text}</span>
          <button
            onClick={() => setStatusBanner(null)}
            className="cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {tab === "inbox" ? (
        <div className="flex-1 flex h-full min-h-0 overflow-hidden">
          {/* Left Thread Column (Fixed Viewport Height + Scrollable List) */}
          <div
            className={`${
              selected
                ? "hidden md:flex md:w-[350px] lg:w-[390px]"
                : "w-full md:w-[370px] lg:w-[410px]"
            } flex-col min-h-0 h-full bg-[#faf9fe] dark:bg-[#111018] border-r border-[#eae7f5] dark:border-[#232132] shrink-0`}
          >
            {/* Fixed Top Header & Filters */}
            <div className="p-4 pb-3 space-y-3 shrink-0 border-b border-[#eae7f5]/70 dark:border-[#232132]/70">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-[#181725] dark:text-white tracking-tight">
                    Inbox
                  </h2>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#ebe8fa] dark:bg-[#232034] text-[#5b46f6] dark:text-[#a89cff]">
                    {emails.length}
                  </span>
                </div>
                <button
                  onClick={loadInbox}
                  className="w-7 h-7 rounded-full bg-[#181725] dark:bg-[#262338] text-white flex items-center justify-center hover:bg-[#5b46f6] transition cursor-pointer"
                  title="Sync Inbox"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
                  />
                </button>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8a869e] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && loadInbox()}
                  placeholder="Filter threads..."
                  className="w-full h-9 pl-9 pr-3 rounded-full bg-white dark:bg-[#1a1826] border border-[#e6e3f2] dark:border-[#2c293d] text-xs text-[#181725] dark:text-white placeholder:text-[#9692ab] focus:outline-none focus:border-[#5b46f6]"
                />
              </div>

              {/* Pill Filter Tabs */}
              <div className="flex items-center gap-1.5 pt-0.5">
                <button
                  onClick={() => {
                    setTab("inbox");
                    setUnreadOnly(false);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    tab === "inbox" && !unreadOnly
                      ? "bg-[#181725] dark:bg-[#5b46f6] text-white shadow-xs"
                      : "text-[#635f78] dark:text-[#a6a1bf] hover:bg-white/70 dark:hover:bg-white/5"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => {
                    setTab("inbox");
                    setUnreadOnly(true);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    tab === "inbox" && unreadOnly
                      ? "bg-[#181725] dark:bg-[#5b46f6] text-white shadow-xs"
                      : "text-[#635f78] dark:text-[#a6a1bf] hover:bg-white/70 dark:hover:bg-white/5"
                  }`}
                >
                  Unread
                </button>
                <button
                  onClick={() => setTab("sent_log")}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold text-[#635f78] dark:text-[#a6a1bf] hover:bg-white/70 dark:hover:bg-white/5 transition cursor-pointer"
                >
                  Sent Log
                </button>
              </div>
            </div>

            {/* Always-Visible Scrollable All Mail List Container */}
            <div className="flex-1 min-h-0 overflow-y-scroll mail-list-scroll py-1.5 pr-1">
              {loading ? (
                <div className="p-8 text-center text-xs text-[#8a869e]">
                  Syncing messages from Zoho IMAP...
                </div>
              ) : emails.length === 0 ? (
                <div className="p-10 text-center space-y-1">
                  <p className="text-xs font-semibold text-[#3f3c52] dark:text-[#d4d0e6]">
                    No messages found
                  </p>
                  <p className="text-[11px] text-[#8a869e]">
                    Your inbox is clear or no threads match your filter.
                  </p>
                </div>
              ) : (
                emails.map((mail) => (
                  <EmailCard
                    key={mail.uid}
                    email={mail}
                    selected={selected?.uid === mail.uid}
                    onOpen={handleOpenMail}
                  />
                ))
              )}
            </div>
          </div>

          {/* Right Reading & Thread Workspace */}
          <div className="flex-1 flex flex-col min-w-0 h-full min-h-0 overflow-hidden bg-white dark:bg-[#13121b]">
            {selected ? (
              <>
                {/* Thread Header with Contextual AI Action Chips */}
                <div className="min-h-14 px-6 py-2.5 border-b border-[#eae7f5] dark:border-[#232132] flex flex-wrap items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#ebe8fa] dark:bg-[#2a2545] text-[#5b46f6] dark:text-[#b5a8ff] flex items-center justify-center text-xs font-bold shrink-0">
                      {(selected.from || "M")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-[#181725] dark:text-white truncate">
                        {selected.subject || "(No Subject)"}
                      </h2>
                      <p className="text-[11px] text-[#75718a] dark:text-[#9893b0] truncate">
                        {selected.from} • {selected.date}
                      </p>
                    </div>
                  </div>

                  {/* One-Click AI Chips + Close */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        onRunCopilotPrompt?.(
                          `Summarise this email from ${selected.from} with subject "${selected.subject}":\n\n${selected.body}`
                        )
                      }
                      className="h-7 px-2.5 rounded-full bg-[#f3f1fa] dark:bg-[#221f33] hover:bg-[#5b46f6] text-[#5b46f6] dark:text-[#b3a6ff] hover:text-white text-[11px] font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Summarize</span>
                    </button>

                    <button
                      onClick={() =>
                        onRunCopilotPrompt?.(
                          `Draft a polite, concise reply to ${selected.from} regarding "${selected.subject}" based on this message:\n\n${selected.body}`
                        )
                      }
                      className="h-7 px-2.5 rounded-full bg-[#f3f1fa] dark:bg-[#221f33] hover:bg-[#5b46f6] text-[#5b46f6] dark:text-[#b3a6ff] hover:text-white text-[11px] font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <FileEdit className="w-3 h-3" />
                      <span>AI Draft Reply</span>
                    </button>

                    <button
                      onClick={() => setSelected(null)}
                      className="p-1.5 rounded-lg text-[#7c7891] hover:text-[#181725] dark:hover:text-white hover:bg-[#f5f3fb] dark:hover:bg-white/10 transition cursor-pointer"
                      title="Close thread (Esc)"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Scrollable Message Body */}
                <div className="flex-1 min-h-0 overflow-y-auto mail-list-scroll p-6 space-y-5">
                  <div className="flex justify-center">
                    <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#f6f5fb] dark:bg-[#1c1a29] text-[#75718a] dark:text-[#9893b0]">
                      {selected.date}
                    </span>
                  </div>

                  <div className="max-w-3xl space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] text-[#75718a] dark:text-[#9893b0] px-1">
                      <span className="font-semibold text-[#181725] dark:text-white">
                        {selected.from}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {selected.date}
                      </span>
                    </div>

                    <div className="p-5 rounded-2xl rounded-tl-sm bg-[#f5f4fa] dark:bg-[#1c1a29] border border-[#eae7f5] dark:border-[#2a273b] text-[13.5px] text-[#181725] dark:text-[#f0eff7] whitespace-pre-wrap leading-relaxed">
                      {selected.body || "(No plain-text body content)"}
                    </div>
                  </div>
                </div>

                {/* Bottom Rounded Composer */}
                <div className="p-4 bg-white dark:bg-[#13121b] border-t border-[#eae7f5]/60 dark:border-[#232132]/60 shrink-0">
                  <form
                    onSubmit={handleSendReply}
                    className="max-w-3xl mx-auto rounded-2xl border border-[#e3e0f0] dark:border-[#2c293d] bg-white dark:bg-[#191824] shadow-xs focus-within:border-[#5b46f6] transition p-3"
                  >
                    <textarea
                      ref={replyInputRef}
                      rows={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={`Reply to ${selected.from}... (Press R to focus)`}
                      className="w-full text-[13px] bg-transparent text-[#181725] dark:text-white placeholder:text-[#9692ab] focus:outline-none resize-none"
                    />
                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        className="w-7 h-7 rounded-full text-[#75718a] hover:text-[#5b46f6] hover:bg-[#f5f3fb] dark:hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
                        title="Attach"
                      >
                        <Plus className="w-4 h-4" />
                      </button>

                      <button
                        type="submit"
                        disabled={replying || !replyText.trim()}
                        className="w-8 h-8 rounded-full bg-[#5b46f6] hover:bg-[#4b36e6] disabled:opacity-40 text-white flex items-center justify-center shadow-sm transition cursor-pointer"
                        title="Send Reply"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                </div>
              </>
            ) : (
              /* Clean Empty State */
              <div className="flex-1 hidden md:flex flex-col items-center justify-center text-center p-8 select-none">
                <div className="w-12 h-12 rounded-2xl bg-[#f5f3fb] dark:bg-[#1c1a29] border border-[#e6e3f2] dark:border-[#2a273b] flex items-center justify-center text-[#5b46f6] dark:text-[#9c8eff] mb-3">
                  <MailOpen className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-[#181725] dark:text-white">
                  Select a conversation to read
                </p>
                <p className="text-xs text-[#75718a] dark:text-[#9893b0] mt-1 max-w-xs">
                  Use{" "}
                  <kbd className="px-1.5 py-0.5 rounded bg-[#f3f1fa] dark:bg-[#232034] font-semibold">
                    J
                  </kbd>{" "}
                  /{" "}
                  <kbd className="px-1.5 py-0.5 rounded bg-[#f3f1fa] dark:bg-[#232034] font-semibold">
                    K
                  </kbd>{" "}
                  to step through threads or press{" "}
                  <kbd className="px-1.5 py-0.5 rounded bg-[#f3f1fa] dark:bg-[#232034] font-semibold">
                    Ctrl+K
                  </kbd>{" "}
                  for commands.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Sent Mail Audit Log View */
        <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#eae7f5] dark:border-[#232132] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTab("inbox")}
                className="px-4 py-1.5 rounded-full text-xs font-semibold text-[#635f78] dark:text-[#a6a1bf] hover:bg-[#f5f3fb] dark:hover:bg-white/5 cursor-pointer"
              >
                ← Back to Inbox
              </button>
              <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#181725] dark:bg-[#5b46f6] text-white">
                Sent Mail Log
              </span>
            </div>
            <button
              onClick={loadSentLogs}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#f5f3fb] dark:bg-[#1e1c2b] text-[#181725] dark:text-white hover:bg-[#ebe8fa] transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`w-3 h-3 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-scroll mail-list-scroll">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-[#faf9fe] dark:bg-[#161521] border-b border-[#eae7f5] dark:border-[#232132] text-[#75718a] dark:text-[#9893b0] font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-6">Recipient</th>
                  <th className="py-3.5 px-6">Subject</th>
                  <th className="py-3.5 px-6">Channel</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eae7f5] dark:divide-[#232132]">
                {sentLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-[#8a869e]">
                      No sent email logs recorded yet.
                    </td>
                  </tr>
                ) : (
                  sentLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="hover:bg-[#faf9fe] dark:hover:bg-[#191826] transition"
                    >
                      <td className="py-3.5 px-6 font-semibold text-[#181725] dark:text-white">
                        {log.recipient}
                      </td>
                      <td className="py-3.5 px-6 text-[#4c495e] dark:text-[#d4d0e6]">
                        {log.subject}
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#ebe8fa] dark:bg-[#282442] text-[#5b46f6] dark:text-[#b2a6ff] font-semibold text-[11px]">
                          {log.mail_type}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        {log.status === "Sent" ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold"
                            title={log.error_message}
                          >
                            <AlertCircle className="w-3.5 h-3.5" /> Failed
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 text-[#8a869e] dark:text-[#7e7996]">
                        {String(log.sent_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}