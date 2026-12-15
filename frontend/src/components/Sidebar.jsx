import React from "react";
import {
  Inbox,
  Send,
  FileText,
  Users,
  MessageSquareText,
  Moon,
  Sun,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Mail,
  CalendarClock,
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
    { id: "scheduled", label: "Scheduled", icon: CalendarClock, badge: counts.scheduled },
    { id: "bulk", label: "Bulk Mail", icon: Users },
    { id: "chat", label: "Agent Chat", icon: MessageSquareText },
  ];

  return (
    <div className="mailmate-sidebar flex h-full shrink-0 select-none">
      {collapsed ? (
        <aside className="collapsed-mail-sidebar w-16 flex flex-col items-center justify-between py-3">
          <div className="flex flex-col items-center gap-3">
            <button
              onClick={() => onSelectPage("inbox")}
              className="brand-mark w-9 h-9 rounded-lg text-white flex items-center justify-center transition cursor-pointer"
              title="MailMate"
            >
              <Mail className="w-4.5 h-4.5" />
            </button>

            <div className="flex flex-col items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectPage(item.id)}
                    title={item.label}
                    className={`collapsed-nav-item relative w-10 h-10 rounded-lg flex items-center justify-center transition cursor-pointer ${
                      isActive ? "collapsed-nav-active" : ""
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <button
              onClick={onToggleCollapse}
              className="collapsed-tool w-9 h-9 rounded-lg flex items-center justify-center transition cursor-pointer"
              title="Expand mailbox panel"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
            <div
              className="account-avatar w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold"
              title="zoho-user@company.com"
            >
              ZU
            </div>
          </div>
        </aside>
      ) : (
        <aside className="mailbox-panel w-60 flex flex-col justify-between py-3 px-3 transition-all">
          <div>
            {/* Workspace Title */}
            <div className="h-11 px-2 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="brand-mark w-8 h-8 rounded-lg text-white flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-bold tracking-tight">MailMate</h2>
                  <p className="text-[10.5px] truncate max-w-[150px] opacity-70">
                    zoho-user@company.com
                  </p>
                </div>
              </div>
              <button
                onClick={onToggleCollapse}
                className="sidebar-collapse w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer"
                title="Collapse mailbox panel"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

            {/* Mailbox Navigation */}
            <div className="space-y-0.5">
              <div className="px-3 pb-1.5 pt-1 text-[10.5px] font-bold uppercase tracking-[0.08em] opacity-60">
                Mailboxes
              </div>

              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectPage(item.id)}
                    className={`nav-item w-full flex items-center justify-between px-3 h-10 rounded-full text-[13px] transition cursor-pointer ${
                      isActive
                        ? "nav-item-active"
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
            <div className="secondary-status px-3 py-2.5 rounded-xl border flex items-center gap-2.5 text-[11px]">
              <span className="connection-icon w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span className="connection-copy min-w-0 flex-1">
                <span className="block truncate font-semibold">Zoho IMAP/SMTP</span>
                <span className="connection-label block text-[10px] mt-0.5">Connected</span>
              </span>
              <span className="connection-dot w-2 h-2 rounded-full shrink-0" title="Online" />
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