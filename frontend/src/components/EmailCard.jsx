import React from "react";
import { ArrowUpRight } from "lucide-react";

function getInitials(str = "") {
  const clean = str.replace(/<.*?>/g, "").trim();
  if (!clean) return "M";
  const parts = clean.split(/\s+/);
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
}

export default function EmailCard({
  email,
  selected = false,
  onOpen,
  onAction,
  actionLabel,
}) {
  const displayParty = email.from || email.to || "Unknown Sender";
  const initials = getInitials(displayParty);

  return (
    <div
      onClick={() => onOpen && onOpen(email)}
      className={`group saas-card saas-card-hover rounded-2xl p-3.5 cursor-pointer flex items-center justify-between gap-3 ${
        selected
          ? "!border-indigo-500 !bg-indigo-50/30 ring-2 ring-indigo-500/15"
          : ""
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {/* Avatar with Unread Dot */}
        <div className="relative shrink-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold ${
              email.unread
                ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 border border-slate-200/70"
            }`}
          >
            {initials}
          </div>
          {email.unread && (
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-2 ring-white" />
          )}
        </div>

        {/* Sender & Subject */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[13px] truncate ${
                email.unread ? "font-bold text-slate-900" : "font-semibold text-slate-700"
              }`}
            >
              {displayParty}
            </span>
            <span className="text-[11px] font-medium text-slate-400 shrink-0">
              {email.date}
            </span>
          </div>
          <p
            className={`text-xs truncate mt-0.5 ${
              email.unread ? "font-medium text-slate-800" : "text-slate-500"
            }`}
          >
            {email.subject}
          </p>
        </div>
      </div>

      {onAction && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAction(email);
          }}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}