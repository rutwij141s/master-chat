"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  FolderOpen,
  LogOut,
  Activity,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Palette,
  X,
} from "lucide-react";
import { getStoredTheme } from "@/lib/theme";
import { ThemeSelectorModal } from "../ui/ThemeSelectorModal";
import { Conversation, User, UsageSummary } from "@/lib/types";
import { api } from "@/lib/api";
import { ConversationItem } from "./ConversationItem";
import { cn } from "@/lib/utils";

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onOpenDocuments: () => void;
  user: User | null;
  onLogout: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onRenameConversation,
  onOpenDocuments,
  user,
  onLogout,
  isCollapsed: controlledIsCollapsed,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [currentThemeId, setCurrentThemeId] = useState<string>("opal-crisp");

  const isCollapsed = controlledIsCollapsed !== undefined ? controlledIsCollapsed : internalCollapsed;

  const handleToggle = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setInternalCollapsed(!internalCollapsed);
    }
  };

  useEffect(() => {
    setCurrentThemeId(getStoredTheme());

    const handleThemeChange = (e: any) => {
      if (e.detail?.themeId) {
        setCurrentThemeId(e.detail.themeId);
      }
    };
    window.addEventListener("themechange", handleThemeChange);
    return () => window.removeEventListener("themechange", handleThemeChange);
  }, []);

  useEffect(() => {
    if (user) {
      api.getUsage().then(setUsage).catch(() => {});
    }
  }, [user]);

  // Keyboard shortcut Cmd+K / Ctrl+K for New Chat
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onNewChat();
        if (onCloseMobile) onCloseMobile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNewChat, onCloseMobile]);

  const filteredConversations = conversations.filter((c) =>
    (c.title || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 sm:relative sm:z-30 h-full flex flex-col transition-all duration-200 p-2 sm:p-3",
          // Mobile drawer slide behavior
          isMobileOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0",
          // Desktop width handling
          isCollapsed ? "sm:w-24" : "w-72 sm:w-80"
        )}
      >
        <div
          className={cn(
            "h-full flex flex-col bg-neu-base border border-white/60 shadow-neu-lg rounded-3xl overflow-hidden transition-all duration-200",
            isCollapsed ? "p-2.5 items-center" : "p-3.5"
          )}
        >
          {/* Top Header */}
          <div
            className={cn(
              "w-full flex items-center pb-3 border-b border-slate-300/40 select-none",
              isCollapsed ? "flex-col gap-2.5 justify-center" : "justify-between"
            )}
          >
            {!isCollapsed ? (
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-neu-base border border-white/60 p-1 shadow-neu-sm flex items-center justify-center shrink-0">
                  <img
                    src="/logo.png"
                    alt="MasterChat"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-sm tracking-tight text-slate-800 leading-tight">
                    MasterChat
                  </span>
                  <span className="text-[10px] font-medium text-slate-500 leading-none mt-0.5">
                    by Rutwij Sudke
                  </span>
                </div>
              </div>
            ) : (
              <div
                onClick={handleToggle}
                className="w-10 h-10 rounded-xl bg-neu-base border border-white/60 p-1.5 shadow-neu-sm cursor-pointer hover:shadow-neu transition-all flex items-center justify-center shrink-0"
                title="Expand sidebar"
              >
                <img
                  src="/logo.png"
                  alt="MasterChat"
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            <div className={cn("flex items-center gap-1.5", !isCollapsed && "ml-auto")}>
              {/* Close Button on Mobile */}
              <button
                onClick={onCloseMobile}
                className="sm:hidden w-8 h-8 flex items-center justify-center rounded-xl bg-neu-base border border-white/60 text-slate-600 hover:text-slate-900 shadow-neu-sm active:shadow-neu-inset-sm transition-all"
                title="Close drawer"
              >
                <X className="w-4 h-4 stroke-[2.2]" />
              </button>

              {/* Desktop Collapse/Expand Toggle */}
              <button
                onClick={handleToggle}
                className={cn(
                  "hidden sm:flex items-center justify-center rounded-xl bg-neu-base border border-white/60 text-slate-600 hover:text-slate-900 shadow-neu-sm active:shadow-neu-inset-sm transition-all cursor-pointer",
                  isCollapsed ? "w-10 h-8" : "w-8 h-8"
                )}
                title={isCollapsed ? "Expand sidebar (⌘B)" : "Collapse sidebar (⌘B)"}
              >
                {isCollapsed ? (
                  <ChevronRight className="w-4 h-4 stroke-[2.2]" />
                ) : (
                  <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
                )}
              </button>
            </div>
          </div>

          {/* Action Controls */}
          <div className={cn("flex flex-col gap-2.5 mt-3.5", isCollapsed ? "w-full items-center" : "w-full")}>
            {/* New Chat Button */}
            <button
              onClick={() => {
                onNewChat();
                if (onCloseMobile) onCloseMobile();
              }}
              className={cn(
                "bg-neu-accent hover:opacity-95 text-white font-semibold text-xs rounded-xl shadow-neu-sm hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center cursor-pointer",
                isCollapsed ? "w-10 h-10 justify-center p-0" : "w-full py-2.5 justify-between px-3.5"
              )}
              title="New Chat Session (⌘K)"
            >
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 stroke-[2.5]" />
                {!isCollapsed && <span>New Chat</span>}
              </div>
              {!isCollapsed && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white/20 text-white font-medium">
                  ⌘K
                </span>
              )}
            </button>

            {/* Search Filter (expanded only) */}
            {!isCollapsed && (
              <div className="relative mt-0.5">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search conversations..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-neu-base border border-white/40 text-slate-700 placeholder:text-slate-400 shadow-neu-inset-sm focus:outline-none focus:ring-2 focus:ring-neu-accent/30 transition-all"
                />
              </div>
            )}
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto mt-3.5 space-y-1.5 pr-0.5">
            {!isCollapsed && (
              <div className="flex items-center justify-between px-1.5 py-1 text-[11px] font-semibold text-slate-400 mb-1">
                <span>Recent Chats</span>
                <span>{filteredConversations.length}</span>
              </div>
            )}

            {filteredConversations.length === 0 ? (
              !isCollapsed && (
                <div className="p-4 text-center text-xs font-medium text-slate-400 rounded-2xl shadow-neu-inset-sm mt-2">
                  {search ? "No conversations matched" : "No sessions yet"}
                </div>
              )
            ) : (
              filteredConversations.map((conv) => (
                <ConversationItem
                  key={conv.id}
                  conversation={conv}
                  isActive={conv.id === activeConversationId}
                  isCollapsed={isCollapsed}
                  onSelect={() => {
                    onSelectConversation(conv.id);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  onDelete={onDeleteConversation}
                  onRename={onRenameConversation}
                />
              ))
            )}
          </div>

          {/* Bottom Utility Controls */}
          <div className={cn("pt-3 border-t border-slate-300/40 flex flex-col gap-2 mt-auto w-full", isCollapsed && "items-center")}>
            {/* Documents Manager Button */}
            <button
              onClick={() => {
                onOpenDocuments();
                if (onCloseMobile) onCloseMobile();
              }}
              className={cn(
                "flex items-center gap-2 rounded-xl bg-neu-base border border-white/60 text-slate-700 hover:text-slate-900 font-semibold text-xs shadow-neu-sm hover:shadow-neu active:shadow-neu-inset-sm transition-all cursor-pointer",
                isCollapsed ? "w-10 h-10 justify-center p-0" : "w-full py-2 px-3"
              )}
              title="Knowledge Base & RAG Documents"
            >
              <FolderOpen className="w-4 h-4 stroke-[2.2]" />
              {!isCollapsed && <span>Doc Library</span>}
            </button>

            {/* Admin Dashboard Button (Visible to Administrators) */}
            {(user?.role === "admin" || user?.email === "demo@masterchat.ai" || user?.email?.startsWith("admin@")) && (
              <button
                onClick={() => {
                  router.push("/admin");
                  if (onCloseMobile) onCloseMobile();
                }}
                className={cn(
                  "flex items-center gap-2 rounded-xl bg-neu-base border border-white/60 text-neu-accent font-semibold text-xs shadow-neu-sm hover:shadow-neu active:shadow-neu-inset-sm transition-all cursor-pointer",
                  isCollapsed ? "w-10 h-10 justify-center p-0" : "w-full py-2 px-3"
                )}
                title="Admin Dashboard (Platform Usage & Costs)"
              >
                <ShieldCheck className="w-4 h-4 stroke-[2.2]" />
                {!isCollapsed && <span>Admin Console</span>}
              </button>
            )}

            {/* Usage Metrics Box */}
            {usage && !isCollapsed && (
              <div className="px-3 py-1.5 rounded-xl bg-neu-base shadow-neu-inset-sm text-[11px] font-medium text-slate-600 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3 h-3 text-neu-accent" />
                  <span>Tokens</span>
                </span>
                <span className="font-semibold text-slate-800">
                  {usage.total_tokens.toLocaleString()} (${usage.total_estimated_cost.toFixed(3)})
                </span>
              </div>
            )}

            {/* User Profile & Theme Row */}
            <div className={cn("flex items-center justify-between pt-1", isCollapsed && "flex-col gap-2")}>
              <button
                onClick={() => setIsThemeModalOpen(true)}
                className="w-8 h-8 flex items-center justify-center rounded-xl bg-neu-base border border-white/60 text-slate-600 hover:text-neu-accent shadow-neu-sm active:shadow-neu-inset-sm transition-all cursor-pointer"
                title="Soft UI Theme Palette (8 Themes)"
              >
                <Palette className="w-3.5 h-3.5" />
              </button>

              {!isCollapsed && user && (
                <span className="text-[11px] font-semibold text-slate-600 truncate max-w-[130px] px-2.5 py-1 rounded-full bg-neu-base shadow-neu-inset-sm">
                  {user.email.split("@")[0]}
                </span>
              )}

              <button
                onClick={onLogout}
                className="w-8 h-8 flex items-center justify-center rounded-xl bg-neu-base border border-white/60 text-slate-600 hover:text-rose-600 shadow-neu-sm active:shadow-neu-inset-sm transition-all cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Theme Selector Modal */}
        <ThemeSelectorModal
          isOpen={isThemeModalOpen}
          onClose={() => setIsThemeModalOpen(false)}
        />
      </aside>
    </>
  );
};
