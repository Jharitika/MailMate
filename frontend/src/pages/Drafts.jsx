import React, { useEffect, useState } from "react";
import { RefreshCw, Send, Trash2, X, FileEdit } from "lucide-react";
import { api } from "../services/api";
import EmailCard from "../components/EmailCard";

export default function Drafts({ onCountsChange }) {
  const [drafts, setDrafts] = useState([]);
  const [selectedDraft, setSelectedDraft] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadDrafts = async () => {
    setLoading(true);
    try {
      const res = await api.getDrafts();
      const list = res.drafts || [];
      setDrafts(list);
      if (onCountsChange) {
        onCountsChange((prev) => ({ ...prev, drafts: list.length }));
      }
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrafts();
  }, []);

  const handleOpenDraft = async (draft) => {
    const full = await api.openDraft(draft.uid);
    setSelectedDraft(full);
  };

  const handleSendDraft = async (draft) => {
    try {
      const res = await api.sendDraft(draft.uid);
      alert(res.message);
      setSelectedDraft(null);
      loadDrafts();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleDeleteDraft = async (uid) => {
    try {
      await api.deleteDraft(uid);
      setSelectedDraft(null);
      loadDrafts();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="mail-workspace flex-1 p-4 sm:p-6 overflow-y-auto space-y-5 mail-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#181725] dark:text-white">Zoho Drafts</h1>
          <p className="text-xs text-[#75718a] dark:text-[#9893b0] mt-0.5">
            Synced directly with your Zoho Mail Drafts folder
          </p>
        </div>
        <button
          onClick={loadDrafts}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Sync Drafts</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className={`${selectedDraft ? "lg:col-span-5" : "lg:col-span-12"} space-y-2.5`}>
          {drafts.length === 0 ? (
            <div className="saas-card rounded-2xl p-12 text-center space-y-2">
              <FileEdit className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No saved drafts</p>
              <p className="text-xs text-slate-400">
                Ask MailMate to draft an email or save one from the Compose tab.
              </p>
            </div>
          ) : (
            drafts.map((d) => (
              <EmailCard
                key={d.uid}
                email={d}
                selected={selectedDraft?.uid === d.uid}
                onOpen={handleOpenDraft}
                onAction={handleSendDraft}
                actionLabel="Send"
              />
            ))
          )}
        </div>

        {selectedDraft && (
          <div className="lg:col-span-7 saas-card rounded-3xl p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-[#efedf6] dark:border-[#2d2a42] pb-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                  Draft Preview
                </span>
                <h2 className="font-bold text-base text-[#181725] dark:text-white pt-1">
                  {selectedDraft.subject}
                </h2>
                <p className="text-xs text-[#75718a] dark:text-[#9893b0]">To: {selectedDraft.to}</p>
              </div>
              <button
                onClick={() => setSelectedDraft(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-[13px] text-[#3f3c52] dark:text-[#d4d0e6] whitespace-pre-wrap leading-relaxed bg-[#f8f7fc] dark:bg-[#171623] p-4 rounded-2xl border border-[#efedf6] dark:border-[#2d2a42]">
              {selectedDraft.body}
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={() => handleDeleteDraft(selectedDraft.uid)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
              <button
                onClick={() => handleSendDraft(selectedDraft)}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-sm transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Draft Now</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}