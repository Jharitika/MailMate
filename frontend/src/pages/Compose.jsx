import React, { useState } from "react";
import { Send, FileEdit, Clock, Paperclip, X, Plus } from "lucide-react";
import { api } from "../services/api";

export default function Compose({ onSuccess }) {
  const [to, setTo] = useState("");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [files, setFiles] = useState([]);
  const [banner, setBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFilePick = (e) => {
    const picked = Array.from(e.target.files || []);
    const oversized = picked.find((f) => f.size > 10 * 1024 * 1024);
    if (oversized) {
      setBanner({
        type: "error",
        text: `"${oversized.name}" exceeds the 10 MB per-email attachment limit.`,
      });
      return;
    }
    setFiles((prev) => [...prev, ...picked]);
  };

  const handleSendNow = async () => {
    setSubmitting(true);
    setBanner(null);
    try {
      const fd = new FormData();
      fd.append("to", to);
      fd.append("cc", cc);
      fd.append("bcc", bcc);
      fd.append("subject", subject);
      fd.append("body", body);
      files.forEach((f) => fd.append("files", f));

      const res = await api.sendEmail(fd);
      setBanner({ type: "success", text: res.message });
      setTo("");
      setCc("");
      setBcc("");
      setSubject("");
      setBody("");
      setFiles([]);
      if (onSuccess) onSuccess();
    } catch (e) {
      setBanner({ type: "error", text: e.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveDraft = async () => {
    setSubmitting(true);
    setBanner(null);
    try {
      const res = await api.saveDraft({ to, cc, bcc, subject, body });
      setBanner({ type: "success", text: res.message });
      if (onSuccess) onSuccess();
    } catch (e) {
      setBanner({ type: "error", text: e.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSchedule = async () => {
    if (!scheduleTime) {
      setBanner({ type: "error", text: "Choose a future date & time (IST) first." });
      return;
    }
    setSubmitting(true);
    setBanner(null);
    try {
      const res = await api.createScheduled({
        to,
        cc,
        bcc,
        subject,
        body,
        scheduled_time: scheduleTime,
      });
      setBanner({ type: "success", text: res.message });
      if (onSuccess) onSuccess();
    } catch (e) {
      setBanner({ type: "error", text: e.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mail-workspace flex-1 p-4 sm:p-6 overflow-y-auto mail-page">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#181725] dark:text-white">New Message</h1>
            <p className="text-xs text-[#75718a] dark:text-[#9893b0] mt-0.5">
              Send immediately, save to Zoho Drafts, or schedule delivery in IST
            </p>
          </div>
          {!showCcBcc && (
            <button
              type="button"
              onClick={() => setShowCcBcc(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add CC / BCC
            </button>
          )}
        </div>

        {banner && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-semibold border ${
              banner.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {banner.text}
          </div>
        )}

        <div className="saas-card rounded-3xl overflow-hidden divide-y divide-[#efedf6] dark:divide-[#2d2a42]">
          {/* Recipients Row */}
          <div className="px-5 py-3 flex items-center gap-3">
            <span className="text-xs font-semibold text-[#75718a] dark:text-[#9893b0] w-14">To</span>
            <input
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="priya@company.com, team@company.com"
              className="flex-1 text-sm text-[#181725] dark:text-white placeholder:text-[#9692ab] bg-transparent focus:outline-none"
            />
          </div>

          {showCcBcc && (
            <>
              <div className="px-5 py-3 flex items-center gap-3">
                <span className="text-xs font-semibold text-[#75718a] dark:text-[#9893b0] w-14">CC</span>
                <input
                  type="text"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  placeholder="cc@company.com"
                  className="flex-1 text-sm text-[#181725] dark:text-white placeholder:text-[#9692ab] bg-transparent focus:outline-none"
                />
              </div>
              <div className="px-5 py-3 flex items-center gap-3">
                <span className="text-xs font-semibold text-[#75718a] dark:text-[#9893b0] w-14">BCC</span>
                <input
                  type="text"
                  value={bcc}
                  onChange={(e) => setBcc(e.target.value)}
                  placeholder="bcc@company.com"
                  className="flex-1 text-sm text-[#181725] dark:text-white placeholder:text-[#9692ab] bg-transparent focus:outline-none"
                />
              </div>
            </>
          )}

          {/* Subject Row */}
          <div className="px-5 py-3 flex items-center gap-3">
            <span className="text-xs font-semibold text-[#75718a] dark:text-[#9893b0] w-14">Subject</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Write a clear subject line..."
              className="flex-1 text-sm font-medium text-[#181725] dark:text-white placeholder:text-[#9692ab] bg-transparent focus:outline-none"
            />
          </div>

          {/* Body Editor */}
          <div className="p-5 space-y-3">
            <textarea
              rows={9}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your email body here, or ask the AI Copilot on the right to draft it for you..."
              className="w-full text-sm text-[#181725] dark:text-white placeholder:text-[#9692ab] bg-transparent focus:outline-none leading-relaxed resize-none"
            />

            {/* Attachment Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-xs font-semibold text-slate-700 cursor-pointer transition">
                <Paperclip className="w-3.5 h-3.5 text-indigo-600" />
                <span>Attach Files (≤ 10 MB)</span>
                <input type="file" multiple onChange={handleFilePick} className="hidden" />
              </label>

              {files.map((f, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-xl border border-indigo-100"
                >
                  <span>
                    {f.name} ({(f.size / 1024).toFixed(0)} KB)
                  </span>
                  <button
                    onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-indigo-400 hover:text-rose-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Bottom Toolbar */}
          <div className="px-5 py-3.5 bg-[#faf9fd] dark:bg-[#171623] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <input
                type="datetime-local"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                disabled={submitting}
                onClick={handleSchedule}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition shadow-2xs"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Schedule</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={handleSaveDraft}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-100 transition"
              >
                <FileEdit className="w-3.5 h-3.5" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSendNow}
                className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-sm shadow-indigo-600/20 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Now</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}