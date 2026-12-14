import React from "react";
import { ArrowUpRight } from "lucide-react";

function getInitials(str = "") {
  const clean = str.replace(/<.*?>/g, "").trim();
  if (!clean) return "M";
  const parts = clean.split(/\s+/);
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
}

function cleanSenderName(str = "") {
  const namePart = str.split("<")[0].replace(/"/g, "").trim();
  return namePart || str;
}

export default function EmailCard({
  email,
  selected = false,
  onOpen,
  onAction,
  actionLabel,
}) {
  const rawParty = email.from || email.to || "Unknown Sender";
  const displayParty = cleanSenderName(rawParty);
  const initials = getInitials(rawParty);

  return (
    <div
      onClick={() => onOpen && onOpen(email)}
      className={`group relative mx-2.5 my-1 px-3.5 py-3 rounded-2xl cursor-pointer flex items-start justify-between gap-3 transition-all ${
        selected
          ? "bg-white dark:bg-[#211f30] shadow-sm border border-[#e6e2f5] dark:border-[#34304a]"
          : "hover:bg-white/80 dark:hover:bg-[#1a1826] border border-transparent"
      }`}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        {/* Green Unread Dot + Circular Avatar (Dappr + Clerk Style) */}
        <div className="relative flex items-center gap-2 shrink-0 mt-0.5">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              email.unread ? "bg-emerald-500" : "bg-transparent"
            }`}
          />
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${
              email.unread
                ? "bg-[#ebe8fa] dark:bg-[#2b2647] text-[#5b46f6] dark:text-[#b2a6ff]"
                : "bg-[#efedf7] dark:bg-[#1e1c2b] text-[#6d6982] dark:text-[#9c97b5]"
            }`}
          >
            {initials}
          </div>
        </div>

        {/* Thread Metadata */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[13px] truncate ${
                email.unread
                  ? "font-bold text-[#2b2259] dark:text-white"
                  : "font-semibold text-[#3f3c52] dark:text-[#d4d0e6]"
              }`}
            >
              {displayParty}
            </span>
            <span className="text-[11px] font-medium text-[#6e6699] dark:text-[#9690b5] shrink-0">
              {email.date}
            </span>
          </div>

          <p
            className={`text-xs truncate mt-0.5 ${
              email.unread
                ? "font-semibold text-[#181725] dark:text-[#eceaf6]"
                : "font-medium text-[#5c5870] dark:text-[#a8a3bf]"
            }`}
          >
            {email.subject || "(No Subject)"}
          </p>

          {email.snippet && (
            <p className="text-[11px] text-[#8a869e] dark:text-[#7e7996] truncate mt-0.5">
              {email.snippet}
            </p>
          )}
        </div>
      </div>

      {onAction && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAction(email);
          }}
          className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-[#ebe8fa] dark:bg-[#2a2545] text-[#5b46f6] dark:text-[#b4a8ff] rounded-lg hover:bg-[#5b46f6] hover:text-white transition shrink-0 self-center"
        >
          <span>{actionLabel}</span>
          <ArrowUpRight className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}