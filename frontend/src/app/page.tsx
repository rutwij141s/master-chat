"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Conversation, User } from "@/lib/types";
import { api } from "@/lib/api";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { ChatContainer } from "@/components/chat/ChatContainer";
import { DocumentManager } from "@/components/documents/DocumentManager";
import { applyTheme, getStoredTheme } from "@/lib/theme";

export default function ChatPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isDocumentsOpen, setIsDocumentsOpen] = useState(false);
  const [documentsVersion, setDocumentsVersion] = useState(0);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Authentication check & initial load
  useEffect(() => {
    applyTheme(getStoredTheme());

    const handleThemeChange = (e: any) => {
      if (e.detail?.themeId) {
        applyTheme(e.detail.themeId);
      }
    };
    window.addEventListener("themechange", handleThemeChange);

    const storedUser = localStorage.getItem("masterchat_user");
    const accessToken = localStorage.getItem("masterchat_access_token");

    if (storedUser && accessToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser({ id: "4fd1629e-5f63-4135-80e8-807a1632c551", email: "demo@masterchat.ai" });
      }
    } else {
      // Auto-authenticate as demo user to ensure valid JWT token is set for immediate testing
      api
        .login("demo@masterchat.ai", "Password123!")
        .then((res) => {
          setUser(res.user);
        })
        .catch((err) => {
          console.warn("Auto demo login note:", err);
          setUser({ id: "4fd1629e-5f63-4135-80e8-807a1632c551", email: "demo@masterchat.ai" });
        });
    }

    return () => window.removeEventListener("themechange", handleThemeChange);
  }, []);

  // Keyboard shortcut Cmd+B / Ctrl+B to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        if (window.innerWidth < 640) {
          setIsMobileSidebarOpen((prev) => !prev);
        } else {
          setIsSidebarCollapsed((prev) => !prev);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Fetch conversations
  const loadConversations = async () => {
    try {
      const data = await api.getConversations();
      setConversations(data);
      if (data.length > 0 && !activeConversationId) {
        setActiveConversationId(data[0].id);
      }
    } catch (err) {
      console.warn("Could not load conversations from gateway:", err);
    } finally {
      setIsLoadingConversations(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [user]);

  const handleNewChat = () => {
    setActiveConversationId(null);
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await api.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
    } catch (err) {
      console.error("Failed to delete conversation", err);
    }
  };

  const handleRenameConversation = (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
    );
  };

  const handleConversationCreated = (newConv: Conversation) => {
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newConv.id);
  };

  const handleTitleUpdated = (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
    );
  };

  const handleLogout = () => {
    api.clearTokens();
    setUser(null);
    router.push("/login");
  };

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) || null;

  return (
    <main className="relative flex h-[100dvh] w-screen overflow-hidden bg-background">
      {/* Neo-Brutalist Architecture Grid */}
      <div className="brutal-grid-bg" />

      {/* Mobile Backdrop Overlay */}
      {isMobileSidebarOpen && (
        <div
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 sm:hidden backdrop-blur-xs transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Brutalist Sidebar */}
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={(id) => {
          handleSelectConversation(id);
          setIsMobileSidebarOpen(false);
        }}
        onNewChat={() => {
          handleNewChat();
          setIsMobileSidebarOpen(false);
        }}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={handleRenameConversation}
        onOpenDocuments={() => {
          setIsDocumentsOpen(true);
          setIsMobileSidebarOpen(false);
        }}
        user={user}
        onLogout={handleLogout}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Stage */}
      <div className="relative z-10 flex-1 flex flex-col h-full overflow-hidden p-2 sm:p-3 sm:pl-0">
        <ChatContainer
          activeConversation={activeConversation}
          onConversationCreated={handleConversationCreated}
          onTitleUpdated={handleTitleUpdated}
          onOpenDocuments={() => setIsDocumentsOpen(true)}
          documentsVersion={documentsVersion}
          onToggleSidebar={() => {
            if (typeof window !== "undefined" && window.innerWidth < 640) {
              setIsMobileSidebarOpen((prev) => !prev);
            } else {
              setIsSidebarCollapsed((prev) => !prev);
            }
          }}
          isSidebarCollapsed={isSidebarCollapsed}
        />
      </div>

      {/* Documents Modal */}
      <DocumentManager
        isOpen={isDocumentsOpen}
        onClose={() => setIsDocumentsOpen(false)}
        onDocumentCountChange={() => setDocumentsVersion((v) => v + 1)}
      />
    </main>
  );
}
