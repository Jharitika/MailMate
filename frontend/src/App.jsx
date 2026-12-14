import React, { useState, useEffect, useRef } from "react";
import {
  UploadCloud,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  PanelRightClose,
  Search,
  Inbox as InboxIcon,
  Send,
  FileText,
  Users,
  Sun,
  Moon,
  CornerDownLeft,
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ChatPanel from "./components/ChatPanel";
import Inbox from "./pages/Inbox";
import Compose from "./pages/Compose";
import Drafts from "./pages/Drafts";
import Scheduled from "./pages/Scheduled";
import BulkMail from "./pages/BulkMail";
import { api } from "./services/api";

export default function App() {
  const [activePage, setActivePage] = useState("inbox");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(true);
  const [counts, setCounts] = useState({ unread: 0, drafts: 0, scheduled: 0 });
  const [recentScheduled, setRecentScheduled] = useState([]);
  const [messages, setMessages] = useState([]);

  // Inline Command Palette State (Ctrl+K / Cmd+K)
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [commandIndex, setCommandIndex] = useState(0);
  const commandInputRef = useRef(null);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("mailmate-theme") || "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("mailmate-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const refreshSidebarData = async () => {
    try {
      const [inboxRes, draftsRes, schedRes] = await Promise.all([
        api.getInbox(true, "", 50),
        api.getDrafts(),
        api.getScheduled(),
      ]);
      const schedList = schedRes.items || [];
      setCounts({
        unread: (inboxRes.emails || []).length,
        drafts: (draftsRes.drafts || []).length,
        scheduled: schedList.filter((s) => s.status === "Pending").length,
      });
      setRecentScheduled(schedList.slice(0, 3));
    } catch {
      // Silent background sync when backend/Zoho is offline
    }
  };

  useEffect(() => {
    refreshSidebarData();
  }, []);

  const triggerCopilotPrompt = async (promptText) => {
    setCopilotOpen(true);
    setMessages((prev) => [...prev, { role: "user", content: promptText }]);
    try {
      const res = await api.chat(promptText);
      const replyText =
        res.reply || res.response || res.message || "Action completed.";
      setMessages((prev) => [...prev, { role: "assistant", content: replyText }]);
      refreshSidebarData();
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: err?.message || "Could not reach MailMate agent backend.",
        },
      ]);
    }
  };

  const paletteCommands = [
    {
      id: "inbox",
      label: "Go to Inbox",
      hint: "G I",
      icon: InboxIcon,
      action: () => setActivePage("inbox"),
    },
    {
      id: "compose",
      label: "Compose Mail",
      hint: "G C",
      icon: Send,
      action: () => setActivePage("compose"),
    },
    {
      id: "drafts",
      label: "Go to Drafts",
      hint: "G D",
      icon: FileText,
      action: () => setActivePage("drafts"),
    },
    {
      id: "scheduled",
      label: "Scheduled Queue (IST)",
      hint: "G S",
      icon: Clock,
      action: () => setActivePage("scheduled"),
    },
    {
      id: "bulk",
      label: "Bulk Mail Campaigns",
      hint: "G B",
      icon: Users,
      action: () => setActivePage("bulk"),
    },
    {
      id: "studio",
      label: "Open AI Agent Studio",
      hint: "G A",
      icon: Sparkles,
      action: () => setActivePage("chat"),
    },
    {
      id: "ai-triage",
      label: "Summarize last 5 unread emails",
      hint: "AI",
      icon: Sparkles,
      action: () =>
        triggerCopilotPrompt("Show my last 5 unread mails and summarise them"),
    },
    {
      id: "theme",
      label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
      hint: "Theme",
      icon: theme === "dark" ? Sun : Moon,
      action: toggleTheme,
    },
  ];

  const filteredCommands = paletteCommands.filter((cmd) =>
    cmd.label.toLowerCase().includes(commandQuery.toLowerCase())
  );

  // Global Ctrl+K / Cmd+K Listener
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (commandOpen) {
      setCommandQuery("");
      setCommandIndex(0);
      setTimeout(() => commandInputRef.current?.focus(), 10);
    }
  }, [commandOpen]);

  useEffect(() => {
    setCommandIndex(0);
  }, [commandQuery]);

  // Arrow Navigation inside Open Command Palette
  useEffect(() => {
    if (!commandOpen) return;
    const handlePaletteKeys = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setCommandOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setCommandIndex((prev) =>
          filteredCommands.length ? (prev + 1) % filteredCommands.length : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setCommandIndex((prev) =>
          filteredCommands.length
            ? (prev - 1 + filteredCommands.length) % filteredCommands.length
            : 0
        );
      } else if (e.key === "Enter" && filteredCommands[commandIndex]) {
        e.preventDefault();
        filteredCommands[commandIndex].action();
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", handlePaletteKeys);
    return () => window.removeEventListener("keydown", handlePaletteKeys);
  }, [commandOpen, filteredCommands, commandIndex]);

  return (
    <div className="flex h-screen bg-[#f6f5fb] dark:bg-[#0e0d14] text-[#181725] dark:text-[#f3f2f8] overflow-hidden transition-colors duration-200">
      {/* Inline Ctrl+K Command Palette Modal */}
      {commandOpen && (
        <div
          onClick={() => setCommandOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-start justify-center pt-[13vh] px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#161522] border border-[#e4e1f2] dark:border-[#2d2a42] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 h-12 border-b border-[#ebe8f5] dark:border-[#262338]">
              <Search className="w-4 h-4 text-[#5b46f6] dark:text-[#9c8eff] shrink-0" />
              <input
                ref={commandInputRef}
                type="text"
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Jump to mailbox, toggle theme, or run AI action..."
                className="flex-1 bg-transparent text-sm text-[#181725] dark:text-white placeholder:text-[#8c87a6] focus:outline-none"
              />
              <kbd className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-[#f3f1fa] dark:bg-[#232034] text-[#6d6887] dark:text-[#a8a3c4] border border-[#e3e0f0] dark:border-[#322e4a]">
                ESC
              </kbd>
            </div>

            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {filteredCommands.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#8c87a6]">
                  No matching commands found.
                </div>
              ) : (
                filteredCommands.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  const isSelected = idx === commandIndex;
                  return (
                    <button
                      key={cmd.id}
                      onMouseEnter={() => setCommandIndex(idx)}
                      onClick={() => {
                        cmd.action();
                        setCommandOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition cursor-pointer ${
                        isSelected
                          ? "bg-[#5b46f6] text-white font-semibold"
                          : "text-[#2c2a3b] dark:text-[#e4e2f0] hover:bg-[#f5f3fb] dark:hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={`w-4 h-4 ${
                            isSelected
                              ? "text-white"
                              : "text-[#6e6987] dark:text-[#9893b0]"
                          }`}
                        />
                        <span>{cmd.label}</span>
                      </div>
                      <kbd
                        className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-[#f3f1fa] dark:bg-[#232034] text-[#75718a] dark:text-[#9893b0]"
                        }`}
                      >
                        {cmd.hint}
                      </kbd>
                    </button>
                  );
                })
              )}
            </div>

            <div className="h-9 px-4 bg-[#faf9fe] dark:bg-[#11101a] border-t border-[#ebe8f5] dark:border-[#262338] flex items-center justify-between text-[11px] text-[#75718a] dark:text-[#9893b0]">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="w-3 h-3" /> Select
                </span>
              </div>
              <span>MailMate Command Bar</span>
            </div>
          </div>
        </div>
      )}

      {/* Double-Rail Sidebar */}
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        counts={counts}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden bg-white dark:bg-[#13121b]">
        <Navbar
          activePage={activePage}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onClearChat={() => setMessages([])}
          copilotOpen={copilotOpen}
          onToggleCopilot={() => setCopilotOpen((prev) => !prev)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <div className="flex-1 flex min-h-0 overflow-hidden">
          <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden bg-white dark:bg-[#13121b]">
            {activePage === "inbox" && (
              <Inbox
                onCountsChange={setCounts}
                onRunCopilotPrompt={triggerCopilotPrompt}
              />
            )}
            {activePage === "compose" && <Compose onSuccess={refreshSidebarData} />}
            {activePage === "drafts" && <Drafts onCountsChange={setCounts} />}
            {activePage === "scheduled" && <Scheduled onCountsChange={setCounts} />}
            {activePage === "bulk" && <BulkMail />}
            {activePage === "chat" && (
              <ChatPanel
                mode="full"
                messages={messages}
                setMessages={setMessages}
                onActionSuccess={refreshSidebarData}
                onNavigate={setActivePage}
              />
            )}
          </main>

          {/* Right AI Copilot Drawer */}
          {copilotOpen && activePage !== "chat" && (
            <aside className="w-80 xl:w-[340px] bg-[#faf9fe] dark:bg-[#111018] border-l border-[#eae7f5] dark:border-[#232132] flex flex-col min-h-0 overflow-hidden shrink-0">
              <div className="h-12 px-4 border-b border-[#eae7f5] dark:border-[#232132] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#5b46f6]" />
                  <span className="text-xs font-bold text-[#181725] dark:text-white">
                    MailMate Copilot
                  </span>
                </div>
                <button
                  onClick={() => setCopilotOpen(false)}
                  className="p-1.5 rounded-lg text-[#7c7891] hover:text-[#181725] dark:hover:text-white hover:bg-[#efecf9] dark:hover:bg-white/10 transition cursor-pointer"
                  title="Close Copilot"
                >
                  <PanelRightClose className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <ChatPanel
                  mode="sidebar"
                  messages={messages}
                  setMessages={setMessages}
                  onActionSuccess={refreshSidebarData}
                  onNavigate={setActivePage}
                />
              </div>

              <div className="p-3.5 border-t border-[#eae7f5] dark:border-[#232132] bg-white dark:bg-[#15141f] space-y-2.5 shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7c7891] dark:text-[#9893b0]">
                    Scheduled Queue
                  </span>
                  <button
                    onClick={() => setActivePage("bulk")}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5b46f6] dark:text-[#9c8eff] hover:underline cursor-pointer"
                  >
                    <UploadCloud className="w-3 h-3" />
                    Bulk CSV/XLSX
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>

                {recentScheduled.length === 0 ? (
                  <div className="px-3 py-2 rounded-xl bg-[#f6f5fb] dark:bg-[#1c1a29] border border-[#eae7f5] dark:border-[#282538] text-[11px] text-[#75718a] dark:text-[#9893b0] flex items-center justify-between">
                    <span>No upcoming scheduled mails</span>
                    <button
                      onClick={() => setActivePage("scheduled")}
                      className="text-[#5b46f6] dark:text-[#a598ff] font-semibold hover:underline cursor-pointer"
                    >
                      Manage
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {recentScheduled.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setActivePage("scheduled")}
                        className="px-3 py-2 rounded-xl border border-[#eae7f5] dark:border-[#282538] bg-[#f8f7fc] dark:bg-[#191826] hover:border-[#5b46f6]/50 cursor-pointer transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#181725] dark:text-white truncate">
                            {item.recipients}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ebe8fa] dark:bg-[#282442] text-[#5b46f6] dark:text-[#b2a6ff] shrink-0">
                            {item.status}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#75718a] dark:text-[#9893b0] mt-0.5">
                          <span className="truncate max-w-[165px]">{item.subject}</span>
                          <span className="inline-flex items-center gap-1 text-[10px] shrink-0">
                            <Clock className="w-2.5 h-2.5" />
                            {String(item.scheduled_time).slice(11, 16) || "IST"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 text-[11px] text-[#75718a] dark:text-[#9893b0]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    APScheduler (IST)
                  </span>
                  <button
                    onClick={() => setActivePage("chat")}
                    className="inline-flex items-center gap-1 font-medium text-[#5b46f6] dark:text-[#9c8eff] hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    Full Studio
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

