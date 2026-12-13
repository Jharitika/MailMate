import React, { useEffect, useState } from "react";
import {
  RefreshCw,
  Send,
  X,
  CheckCircle2,
  AlertCircle,
  Inbox as InboxIcon,
  History,
  Filter,
} from "lucide-react";
import { api } from "../services/api";
import EmailCard from "../components/EmailCard";

export default function Inbox({ externalKeyword = "", onCountsChange }) {
  const [tab, setTab] = useState("inbox");
  const [emails, setEmails] = useState([]);
  const [sentLogs, setSentLogs] = useState([]);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [keyword, setKeyword] = useState(externalKeyword);
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(false);
  const [replying, setReplying] = useState(false);

  useEffect(() => {
    setKeyword(externalKeyword);
  }, [externalKeyword]);

  const loadInbox = async () => {
    setLoading(true);
    try {
      const res = await api.getInbox(unreadOnly, keyword);
      const list = res.emails || [];
      setEmails(list);
      if (onCountsChange) {
        onCountsChange((prev) => ({
          ...prev,
          unread: list.filter((e) => e.unread).length,
        }));
      }
    } catch (e) {
      alert(e.message);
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
      alert(e.message);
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
    } catch (e) {
      alert(e.message);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selected) return;
    setReplying(true);
    try {
      await api.replyEmail(selected.uid, replyText);
      setReplyText("");
      alert("Reply sent in thread!");
    } catch (err) {
      alert(err.message);
    } finally {
      setReplying(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-slate-200/70 rounded-xl">
          <button
            onClick={() => setTab("inbox")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
              tab === "inbox"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <InboxIcon className="w-3.5 h-3.5 text-indigo-600" />
            <span>Zoho Inbox</span>
          </button>
          <button
            onClick={() => setTab("sent_log")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
              tab === "sent_log"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <History className="w-3.5 h-3.5 text-indigo-600" />
            <span>Sent Mail Log</span>
          </button>
        </div>

        {tab === "inbox" ? (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Filter keyword..."
                className="text-xs bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-2 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-xl cursor-pointer hover:bg-slate-50">
              <input
                type="checkbox"
                checked={unreadOnly}
                onChange={(e) => setUnreadOnly(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span>Unread only</span>
            </label>

            <button
              onClick={loadInbox}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        ) : (
          <button
            onClick={loadSentLogs}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Log</span>
          </button>
        )}
      </div>

      {/* View Body */}
      {tab === "inbox" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-0">
          <div
            className={`${
              selected ? "lg:col-span-5" : "lg:col-span-12"
            } space-y-2.5 overflow-y-auto pr-1`}
          >
            {loading ? (
              <div className="saas-card rounded-2xl p-10 text-center text-xs text-slate-500">
                Syncing messages from Zoho IMAP...
              </div>
            ) : emails.length === 0 ? (
              <div className="saas-card rounded-2xl p-12 text-center space-y-1">
                <p className="text-sm font-semibold text-slate-700">No emails found</p>
                <p className="text-xs text-slate-400">
                  Try clearing your search keyword or toggling off "Unread only".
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

          {/* Detail Reading Pane */}
          {selected && (
            <div className="lg:col-span-7 saas-card rounded-2xl p-6 flex flex-col justify-between space-y-4 overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-slate-900 leading-snug">
                      {selected.subject}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">{selected.from}</span>
                      <span>•</span>
                      <span>{selected.date}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-[13px] text-slate-700 whitespace-pre-wrap leading-relaxed bg-slate-50/80 p-4 rounded-xl border border-slate-100 max-h-80 overflow-y-auto">
                  {selected.body || "(No plain-text body content)"}
                </div>
              </div>

              <form onSubmit={handleSendReply} className="pt-3 border-t border-slate-100 space-y-2.5">
                <textarea
                  rows={2}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a quick reply in this thread..."
                  className="w-full text-xs sm:text-sm border border-slate-200 rounded-xl p-3 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={replying || !replyText.trim()}
                    className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-40 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{replying ? "Sending..." : "Send Thread Reply"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      ) : (
        /* Sent Mail Audit Log */
        <div className="saas-card rounded-2xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-4">Recipient</th>
                <th className="p-4">Subject</th>
                <th className="p-4">Channel</th>
                <th className="p-4">Delivery Status</th>
                <th className="p-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sentLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    No sent email logs recorded yet.
                  </td>
                </tr>
              ) : (
                sentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition">
                    <td className="p-4 font-semibold text-slate-800">{log.recipient}</td>
                    <td className="p-4 text-slate-600">{log.subject}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
                        {log.mail_type}
                      </span>
                    </td>
                    <td className="p-4">
                      {log.status === "Sent" ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-600 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1.5 text-rose-600 font-semibold"
                          title={log.error_message}
                        >
                          <AlertCircle className="w-3.5 h-3.5" /> Failed
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-slate-400">{String(log.sent_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}