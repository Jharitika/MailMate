import React from "react";
import { Search, Sun, Moon, Bot, Trash2 } from "lucide-react";

const PAGE_TITLES = {
  inbox: "Inbox",
  compose: "Compose Mail",
  drafts: "Drafts",
  scheduled: "Scheduled Outbox",
  bulk: "Bulk Mail",
  chat: "Agent Chat",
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
    <header className="mail-navbar h-13 px-5 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <h1 className="text-sm font-bold text-[#181725] dark:text-white truncate">
          {PAGE_TITLES[activePage] || "MailMate"}
        </h1>
      </div>

      {/* Command Palette Trigger */}
      <button
        type="button"
        onClick={onOpenCommandPalette}
        className="command-trigger flex-1 max-w-md h-8.5 px-3 flex items-center justify-between text-xs transition cursor-pointer"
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
            className="header-action h-8 px-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
            title="Clear conversation"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Clear</span>
          </button>
        )}

        <button
          onClick={onToggleTheme}
          className="header-action w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer"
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
            className={`header-action h-9 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
              copilotOpen
                ? "bg-[#5b46f6] border-[#5b46f6] text-white shadow-xs"
                : "bg-white dark:bg-[#191824] border-[#e6e3f2] dark:border-[#2c293d] text-[#181725] dark:text-[#e4e2f0] hover:bg-[#f5f3fb] dark:hover:bg-white/5"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Agent Chat</span>
          </button>
        )}
      </div>
    </header>
  );
}