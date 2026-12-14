import React from "react";
import { Search, Sun, Moon, Sparkles, Trash2 } from "lucide-react";

const PAGE_TITLES = {
  inbox: "Inbox",
  compose: "Compose Mail",
  drafts: "Drafts",
  scheduled: "Scheduled Outbox",
  bulk: "Bulk Mail Campaigns",
  chat: "AI Agent Studio",
};

export default function Navbar({
  activePage,
  onOpenCommandPalette,
  onClearChat,
  copilotOpen,
  onToggleCopilot,
  theme,
  onToggleTheme,
}) {
  return (
    <header className="h-13 px-5 bg-white dark:bg-[#13121b] border-b border-[#eae7f5] dark:border-[#232132] flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <h1 className="text-sm font-bold text-[#181725] dark:text-white truncate">
          {PAGE_TITLES[activePage] || "MailMate"}
        </h1>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#f5f3fb] dark:bg-[#1d1b2b] text-[#5b46f6] dark:text-[#a79bff] border border-[#e6e3f2] dark:border-[#2c293d]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Groq Tool-Calling
        </span>
      </div>

      {/* Command Palette Trigger */}
      <button
        type="button"
        onClick={onOpenCommandPalette}
        className="flex-1 max-w-md h-8.5 px-3 rounded-xl bg-[#f6f5fb] dark:bg-[#191824] border border-[#e6e3f2] dark:border-[#2c293d] hover:border-[#5b46f6]/60 flex items-center justify-between text-xs text-[#75718a] dark:text-[#9893b0] transition cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 truncate">
          <Search className="w-3.5 h-3.5 text-[#5b46f6] dark:text-[#9c8eff] shrink-0" />
          <span>Jump to mailbox, toggle theme, or run AI action...</span>
        </span>
        <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold rounded bg-white dark:bg-[#232034] text-[#5c5870] dark:text-[#b8b4cc] border border-[#e3e0f0] dark:border-[#322e4a] shrink-0">
          Ctrl K
        </kbd>
      </button>

      <div className="flex items-center gap-2">
        {activePage === "chat" && (
          <button
            onClick={onClearChat}
            className="h-8 px-2.5 rounded-xl border border-[#e6e3f2] dark:border-[#2c293d] text-xs font-medium text-[#4c495e] dark:text-[#d4d0e6] hover:bg-[#f5f3fb] dark:hover:bg-white/5 inline-flex items-center gap-1.5 transition cursor-pointer"
            title="Clear conversation"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Clear</span>
          </button>
        )}

        <button
          onClick={onToggleTheme}
          className="w-8 h-8 rounded-xl border border-[#e6e3f2] dark:border-[#2c293d] flex items-center justify-center text-[#4c495e] dark:text-[#e4e2f0] hover:bg-[#f5f3fb] dark:hover:bg-white/5 transition cursor-pointer"
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-[#5b46f6]" />
          )}
        </button>

        {activePage !== "chat" && (
          <button
            onClick={onToggleCopilot}
            className={`h-8 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition cursor-pointer ${
              copilotOpen
                ? "bg-[#5b46f6] border-[#5b46f6] text-white shadow-xs"
                : "bg-white dark:bg-[#191824] border-[#e6e3f2] dark:border-[#2c293d] text-[#181725] dark:text-[#e4e2f0] hover:bg-[#f5f3fb] dark:hover:bg-white/5"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Copilot</span>
          </button>
        )}
      </div>
    </header>
  );
}