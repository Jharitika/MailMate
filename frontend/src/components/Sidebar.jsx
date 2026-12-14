import React from "react";
import {
  Inbox,
  Send,
  FileText,
  Clock,
  Users,
  Sparkles,
  Moon,
  Sun,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Zap,
} from "lucide-react";

export default function Sidebar({
  activePage,
  onSelectPage,
  counts = {},
  collapsed = false,
  onToggleCollapse,
  theme,
  onToggleTheme,
}) {
  const navItems = [
    { id: "inbox", label: "Inbox", icon: Inbox, badge: counts.unread },
    { id: "compose", label: "Compose Mail", icon: Send },
    { id: "drafts", label: "Drafts", icon: FileText, badge: counts.drafts },
    { id: "scheduled", label: "Scheduled", icon: Clock, badge: counts.scheduled },
    { id: "bulk", label: "Bulk Campaigns", icon: Users },
    { id: "chat", label: "AI Agent Studio", icon: Sparkles },
  ];

  return (
    <div className="flex h-full shrink-0 select-none">
      {/* Far-Left Dark Obsidian App Rail (Dappr Style) */}
      <div className="w-14 bg-[#16151e] dark:bg-[#09080d] border-r border-[#262433] flex flex-col items-center justify-between py-3.5 shrink-0">
        <div className="flex flex-col items-center gap-4">
          {/* Brand Logo */}
          <button
            onClick={() => onSelectPage("inbox")}
            className="w-9 h-9 rounded-xl bg-[#5b46f6] hover:bg-[#4c37e8] text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-950/50 transition cursor-pointer"
            title="MailMate Workspace"
          >
            <Zap className="w-4 h-4 fill-white" />
          </button>

          <div className="w-6 h-[1px] bg-white/10" />

          {/* Quick Rail Icons */}
          <div className="flex flex-col items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectPage(item.id)}
                  title={item.label}
                  className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ${
                    isActive
                      ? "bg-white/15 text-white shadow-inner"
                      : "text-zinc-400 hover:text-white hover:bg-white/8"
                  }`}
                >
                  {isActive && (
                    <span className="absolute -left-2.5 w-1 h-4 rounded-r-full bg-[#7c69ff]" />
                  )}
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Rail Collapse & Account Avatar */}
        <div className="flex flex-col items-center gap-3">
          <button
            onClick={onToggleCollapse}
            className="w-8 h-8 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
            title={collapsed ? "Expand mailbox panel" : "Collapse mailbox panel"}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          <div
            className="relative w-8 h-8 rounded-full bg-gradient-to-tr from-[#5b46f6] to-[#9b8afb] text-white flex items-center justify-center text-[11px] font-bold ring-2 ring-white/15"
            title="zoho-user@company.com (Online)"
          >
            ZU
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#16151e]" />
          </div>
        </div>
      </div>

      {/* Secondary Soft-Lavender Mailbox Sidebar (Clerk + Dappr Style) */}
      {!collapsed && (
        <aside className="w-56 bg-lavender-rail border-r border-[#e8e5f3] dark:border-[#222030] flex flex-col justify-between p-3.5 transition-all">
          <div className="space-y-5">
            {/* Workspace Title */}
            <div className="flex items-center justify-between px-1.5 pt-0.5">
              <div>
                <h2 className="text-[15px] font-bold tracking-tight text-[#181725] dark:text-white">
                  MailMate
                </h2>
                <p className="text-[11px] text-[#75718a] dark:text-[#9893b0] truncate max-w-[165px]">
                  zoho-user@company.com
                </p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ebe8fa] dark:bg-[#252238] text-[#5b46f6] dark:text-[#a598ff]">
                v1.0
              </span>
            </div>

            {/* Mailbox Navigation */}
            <div className="space-y-1">
              <div className="px-2 pb-1 text-[11px] font-semibold text-[#85819c] dark:text-[#7e7996]">
                Mailboxes
              </div>

              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectPage(item.id)}
                    className={`w-full flex items-center justify-between px-3 h-9 rounded-xl text-[13px] transition cursor-pointer ${
                      isActive
                        ? "bg-white dark:bg-[#1f1d2c] text-[#5b46f6] dark:text-white font-semibold shadow-xs border border-[#ebe8f5] dark:border-[#2e2b40]"
                        : "text-[#4c495e] dark:text-[#b4b0c7] hover:bg-white/60 dark:hover:bg-white/5 hover:text-[#181725] dark:hover:text-white font-medium"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? "text-[#5b46f6] dark:text-[#8f7eff]"
                            : "text-[#7c7891] dark:text-[#86819e]"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge > 0 && (
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? "bg-[#5b46f6] text-white"
                            : "bg-[#e7e4f5] dark:bg-[#262336] text-[#5b46f6] dark:text-[#b7adff]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Connection Pill & Clerk-Style Dark Mode Toggle Switch */}
          <div className="space-y-2.5 pt-3 border-t border-[#e6e3f2] dark:border-[#222030]">
            <div className="px-2.5 py-2 rounded-xl bg-white/80 dark:bg-[#191824] border border-[#e8e5f3] dark:border-[#282538] flex items-center gap-2 text-[11px] text-[#524e66] dark:text-[#b8b4cc]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span className="truncate font-medium">Zoho IMAP/SMTP Online</span>
            </div>

            {/* Dark Mode Toggle Row (Exact Clerk.chat bottom switch style) */}
            <button
              onClick={onToggleTheme}
              className="w-full px-2.5 py-2 rounded-xl hover:bg-white/70 dark:hover:bg-white/5 flex items-center justify-between text-[13px] font-medium text-[#4c495e] dark:text-[#d4d1e3] transition cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-[#5b46f6]" />
                )}
                <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
              </div>

              {/* Pill Switch */}
              <div
                className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                  theme === "dark"
                    ? "bg-[#5b46f6] justify-end"
                    : "bg-[#dcd9eb] justify-start"
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-xs block" />
              </div>
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}