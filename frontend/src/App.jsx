import React, { useState, useEffect } from "react";
import { UploadCloud, Clock, CheckCircle2, Sparkles, ArrowUpRight } from "lucide-react";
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
  const [activePage, setActivePage] = useState("chat");
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [counts, setCounts] = useState({ unread: 0, drafts: 0, scheduled: 0 });
  const [recentScheduled, setRecentScheduled] = useState([]);
  const [messages, setMessages] = useState([]);

  const refreshSidebarData = async () => {
    try {
      const [inboxRes, draftsRes, schedRes] = await Promise.all([
        api.getInbox(true, "", 20),
        api.getDrafts(),
        api.getScheduled(),
      ]);
      const schedList = schedRes.items || [];
      setCounts({
        unread: (inboxRes.emails || []).length,
        drafts: (draftsRes.drafts || []).length,
        scheduled: schedList.filter((s) => s.status === "Pending").length,
      });
      setRecentScheduled(schedList.slice(0, 4));
    } catch {
      // Silent background sync when backend/Zoho is offline
    }
  };

  useEffect(() => {
    refreshSidebarData();
  }, []);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    setSubmittedSearch(searchQuery);
    setActivePage("inbox");
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        counts={counts}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          activePage={activePage}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={handleGlobalSearch}
          onClearChat={() => setMessages([])}
          sidePanelOpen={sidePanelOpen}
          onToggleSidePanel={() => setSidePanelOpen((prev) => !prev)}
        />

        <div className="flex-1 flex min-h-0">
          {activePage === "chat" && (
            <ChatPanel
              mode="full"
              messages={messages}
              setMessages={setMessages}
              onActionSuccess={refreshSidebarData}
              onNavigate={setActivePage}
            />
          )}
          {activePage === "inbox" && (
            <Inbox externalKeyword={submittedSearch} onCountsChange={setCounts} />
          )}
          {activePage === "compose" && <Compose onSuccess={refreshSidebarData} />}
          {activePage === "drafts" && <Drafts onCountsChange={setCounts} />}
          {activePage === "scheduled" && <Scheduled onCountsChange={setCounts} />}
          {activePage === "bulk" && <BulkMail />}

          {/* Action Hub Drawer on Agent Studio */}
          {sidePanelOpen && activePage === "chat" && (
            <aside className="w-80 bg-white border-l border-slate-200/80 p-5 flex flex-col justify-between shrink-0 overflow-y-auto hidden xl:flex">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      AI Action Hub
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Live automation & campaign status
                    </p>
                  </div>
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                </div>

                {/* Bulk Launcher Card */}
                <div
                  onClick={() => setActivePage("bulk")}
                  className="p-4 rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50 hover:border-indigo-400 transition cursor-pointer group space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                      <UploadCloud className="w-4 h-4" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Bulk Personalised Mail</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Upload .xlsx or .txt list with {"{name}"} tags
                    </p>
                  </div>
                </div>

                {/* Scheduled Queue Preview */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Scheduled Queue</span>
                    <button
                      onClick={() => setActivePage("scheduled")}
                      className="text-[11px] font-semibold text-indigo-600 hover:underline"
                    >
                      Manage
                    </button>
                  </div>

                  {recentScheduled.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center text-[11px] text-slate-400">
                      No upcoming scheduled emails
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {recentScheduled.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-800 truncate">
                              {item.recipients}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                              {item.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 truncate">{item.subject}</p>
                          <div className="flex items-center gap-1 text-[10px] text-slate-400 pt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{String(item.scheduled_time)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/70 flex items-center gap-2.5 text-[11px] font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>APScheduler Worker Active (IST)</span>
              </div>
            </aside>
          )}

          {/* Persistent Copilot Side Drawer on All Other Screens */}
          {sidePanelOpen && activePage !== "chat" && (
            <ChatPanel
              mode="sidebar"
              messages={messages}
              setMessages={setMessages}
              onActionSuccess={refreshSidebarData}
              onNavigate={setActivePage}
            />
          )}
        </div>
      </div>
    </div>
  );
}