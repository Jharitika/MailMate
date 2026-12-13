import React from "react";
import {
  Search,
  Trash2,
  PanelRightClose,
  PanelRightOpen,
  Cpu,
  ChevronRight,
} from "lucide-react";

const PAGE_TITLES = {
  chat: "AI Agent Studio",
  inbox: "Inbox & Audit Logs",
  compose: "Compose Message",
  drafts: "Zoho Drafts",
  scheduled: "Scheduled Queue",
  bulk: "Bulk Personalisation",
};

export default function Navbar({
  activePage,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onClearChat,
  sidePanelOpen,
  onToggleSidePanel,
}) {
  return (
    <header className="h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-6 flex items-center justify-between gap-4 shrink-0 z-10">
      {/* Left Breadcrumb & Model Pill */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-1.5 text-sm">
          <span className="text-slate-400 font-medium hidden sm:inline">MailMate</span>
          <ChevronRight className="w-4 h-4 text-slate-300 hidden sm:inline" />
          <span className="font-bold text-slate-900 tracking-tight">
            {PAGE_TITLES[activePage] || "Workspace"}
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-[11px] font-semibold text-slate-600">
          <Cpu className="w-3 h-3 text-indigo-600" />
          <span>Groq Tool-Calling SDK</span>
        </div>
      </div>

      {/* Right Search & Action Controls */}
      <div className="flex items-center gap-2.5">
        <form onSubmit={onSearchSubmit} className="relative hidden md:block">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Zoho mails..."
            className="w-60 pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition"
          />
        </form>

        {activePage === "chat" && (
          <button
            onClick={onClearChat}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Clear</span>
          </button>
        )}

        <button
          onClick={onToggleSidePanel}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition ${
            sidePanelOpen
              ? "bg-indigo-50 text-indigo-700 border-indigo-200/80 hover:bg-indigo-100"
              : "bg-slate-900 text-white border-slate-900 hover:bg-slate-800"
          }`}
        >
          {sidePanelOpen ? (
            <>
              <PanelRightClose className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {activePage === "chat" ? "Hide Hub" : "Hide Copilot"}
              </span>
            </>
          ) : (
            <>
              <PanelRightOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {activePage === "chat" ? "Action Hub" : "AI Copilot"}
              </span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}