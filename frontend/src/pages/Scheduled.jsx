import React, { useEffect, useState } from "react";
import { RefreshCw, XCircle, Edit3, Check, Clock, CheckCircle2 } from "lucide-react";
import { api } from "../services/api";

export default function Scheduled({ onCountsChange }) {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editSubject, setEditSubject] = useState("");
  const [editTime, setEditTime] = useState("");

  const loadScheduled = async () => {
    try {
      const res = await api.getScheduled();
      const list = res.items || [];
      setItems(list);
      if (onCountsChange) {
        onCountsChange((prev) => ({
          ...prev,
          scheduled: list.filter((i) => i.status === "Pending").length,
        }));
      }
    } catch (e) {
      alert(e.message);
    }
  };

  useEffect(() => {
    loadScheduled();
  }, []);

  const handleCancel = async (id) => {
    try {
      await api.cancelScheduled(id);
      loadScheduled();
    } catch (e) {
      alert(e.message);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditSubject(item.subject);
    setEditTime(String(item.scheduled_time).replace(" ", "T").slice(0, 16));
  };

  const saveEdit = async (id) => {
    try {
      await api.updateScheduled(id, {
        subject: editSubject,
        scheduled_time: editTime,
      });
      setEditingId(null);
      loadScheduled();
    } catch (e) {
      alert(e.message);
    }
  };

  const pendingCount = items.filter((i) => i.status === "Pending").length;
  const sentCount = items.filter((i) => i.status === "Sent").length;

  const badgeStyle = (status) => {
    switch (status) {
      case "Pending":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Sent":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Cancelled":
        return "bg-slate-100 text-slate-600 border-slate-200";
      default:
        return "bg-rose-50 text-rose-700 border-rose-200";
    }
  };

  return (
    <div className="mail-workspace flex-1 p-4 sm:p-6 overflow-y-auto space-y-5 mail-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#181725] dark:text-white">Scheduled Queue</h1>
          <p className="text-xs text-[#75718a] dark:text-[#9893b0] mt-0.5">
            Persistent MySQL + APScheduler worker (Asia/Kolkata IST)
          </p>
        </div>
        <button
          onClick={loadScheduled}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="saas-card rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#75718a] dark:text-[#9893b0]">Pending Dispatch</p>
            <p className="text-xl font-bold text-[#181725] dark:text-white">{pendingCount}</p>
          </div>
        </div>
        <div className="saas-card rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#75718a] dark:text-[#9893b0]">Completed</p>
            <p className="text-xl font-bold text-[#181725] dark:text-white">{sentCount}</p>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="mail-table-shell rounded-2xl overflow-x-auto bg-white dark:bg-[#191824]">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="bg-[#faf9fd] dark:bg-[#171623] border-b border-[#e8e5f2] dark:border-[#2d2a42] text-[#75718a] dark:text-[#9893b0] font-semibold uppercase tracking-wider">
            <tr>
              <th className="p-4">Recipients</th>
              <th className="p-4">Subject</th>
              <th className="p-4">Scheduled Time (IST)</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-10 text-center text-slate-400">
                  No scheduled emails in the queue.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-[#faf9fd] dark:hover:bg-[#201e2e] transition text-[#4c495e] dark:text-[#d4d0e6]">
                  <td className="p-4 font-semibold text-[#181725] dark:text-white">{item.recipients}</td>
                  <td className="p-4">
                    {editingId === item.id ? (
                      <input
                        value={editSubject}
                        onChange={(e) => setEditSubject(e.target.value)}
                        className="border border-slate-300 rounded-lg px-2.5 py-1.5 w-full focus:outline-none focus:border-indigo-500"
                      />
                    ) : (
                      item.subject
                    )}
                  </td>
                  <td className="p-4 text-slate-600 font-mono text-[11px]">
                    {editingId === item.id ? (
                      <input
                        type="datetime-local"
                        value={editTime}
                        onChange={(e) => setEditTime(e.target.value)}
                        className="border border-slate-300 rounded-lg px-2 py-1"
                      />
                    ) : (
                      String(item.scheduled_time)
                    )}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full font-semibold border ${badgeStyle(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {item.status === "Pending" && (
                      <>
                        {editingId === item.id ? (
                          <button
                            onClick={() => saveEdit(item.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100"
                          >
                            <Check className="w-3.5 h-3.5" /> Save
                          </button>
                        ) : (
                          <button
                            onClick={() => startEdit(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                        )}
                        <button
                          onClick={() => handleCancel(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 font-semibold hover:bg-rose-100"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}