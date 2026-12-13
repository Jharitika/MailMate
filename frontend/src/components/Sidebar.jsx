import React from "react";
import {
  Sparkles,
  Inbox,
  Send,
  FileEdit,
  Clock,
  Users,
  ShieldCheck,
  Zap,
} from "lucide-react";

export default function Sidebar({
  activePage,
  onSelectPage,
  counts = { unread: 0, drafts: 0, scheduled: 0 },
  zohoEmail = "zoho-user@company.com",
}) {
  const navGroups = [
    {
      title: "AI Workspace",
      items: [
        { id: "chat", label: "Agent Studio", icon: Sparkles, badge: null, accent: true },
      ],
    },
    {
      title: "Mail Operations",
      items: [
        { id: "inbox", label: "Inbox & Logs", icon: Inbox, badge: counts.unread || null },
        { id: "compose", label: "Compose", icon: Send, badge: null },
        { id: "drafts", label: "Drafts", icon: FileEdit, badge: counts.drafts || null },
        { id: "scheduled", label: "Scheduled", icon: Clock, badge: counts.scheduled || null },
        { id: "bulk", label: "Bulk Campaigns", icon: Users, badge: null },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-[#0B0F19] text-slate-300 flex flex-col justify-between shrink-0 select-none border-r border-slate-800/80">
      {/* Brand Header */}
      <div className="p-4">
        <div
          onClick={() => onSelectPage("chat")}
          className="flex items-center justify-between px-2 py-2 mb-6 cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-600/30 ring-1 ring-white/20 group-hover:scale-105 transition-transform">
              <Zap className="w-4 h-4 text-white fill-white" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white block leading-none">
                MailMate
              </span>
              <span className="text-[10px] font-medium text-indigo-400 tracking-wider uppercase mt-1 block">
                Enterprise AI
              </span>
            </div>
          </div>
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            v1.0
          </span>
        </div>

        {/* Navigation Groups */}
        <div className="space-y-6">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1.5">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                {group.title}
              </p>
              <nav className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onSelectPage(item.id)}
                      className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                        isActive
                          ? "bg-gradient-to-r from-indigo-600/20 to-violet-600/10 text-white border border-indigo-500/30 shadow-sm"
                          : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-indigo-500" />
                      )}
                      <div className="flex items-center gap-3">
                        <Icon
                          className={`w-4 h-4 ${
                            isActive
                              ? "text-indigo-400"
                              : item.accent
                              ? "text-violet-400"
                              : "text-slate-400"
                          }`}
                        />
                        <span>{item.label}</span>
                      </div>
                      {item.badge !== null && (
                        <span
                          className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                            isActive
                              ? "bg-indigo-500 text-white"
                              : "bg-slate-800 text-slate-300 border border-slate-700"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Active Account & Security Card */}
      <div className="p-4">
        <div className="p-3.5 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-900/60 border border-slate-800/90 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
              Configured Account
            </span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <p className="text-xs font-semibold text-slate-100 truncate">{zohoEmail}</p>
          <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-[11px] font-medium text-emerald-400">
              Zoho IMAP/SMTP Online
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}