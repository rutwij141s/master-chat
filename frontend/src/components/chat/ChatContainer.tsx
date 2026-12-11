"use client";

import React, { useState, useEffect, useRef } from "react";
import { Message, Conversation, Citation } from "@/lib/types";
import { api } from "@/lib/api";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { ModelSelector } from "./ModelSelector";
import { FileText, Database, Download, FileDown, Check, Globe, PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatContainerProps {
  activeConversation: Conversation | null;
  onConversationCreated: (conv: Conversation) => void;
  onTitleUpdated: (id: string, title: string) => void;
  onOpenDocuments: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  documentsVersion?: number;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({
  activeConversation,
  onConversationCreated,
  onTitleUpdated,
  onOpenDocuments,
  onToggleSidebar,
  isSidebarCollapsed = false,
  documentsVersion = 0,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedModel, setSelectedModel] = useState("gpt-4o");
  const [documentCount, setDocumentCount] = useState<number>(0);
  const [activeDocumentName, setActiveDocumentName] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const refreshDocuments = async () => {
    try {
      const res = await api.getDocuments();
      if (res && res.documents) {
        setDocumentCount(res.total || res.documents.length);
        if (res.documents.length > 0) {
          setActiveDocumentName(res.documents[0].filename);
        } else {
          setActiveDocumentName(null);
        }
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshDocuments();
  }, [documentsVersion]);

  useEffect(() => {
    if (activeConversation) {
      api
        .getMessages(activeConversation.id)
        .then(setMessages)
        .catch((err) => console.error("Failed to load messages", err));
    } else {
      setMessages([]);
    }
  }, [activeConversation?.id]);

  const handleStopStream = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleSend = async (
    userText: string,
    useRag: boolean,
    model: string,
    useWebSearch?: boolean
  ) => {
    if (!userText.trim() || isStreaming) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      conversation_id: activeConversation?.id || "",
      role: "user",
      content: userText,
      created_at: new Date().toISOString(),
    };

    const assistantMsgId = `asst-${Date.now()}`;
    const initialAssistantMsg: Message = {
      id: assistantMsgId,
      conversation_id: activeConversation?.id || "",
      role: "assistant",
      content: "",
      model: model,
      sources: [],
      created_at: new Date().toISOString(),
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMsg, initialAssistantMsg]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    let accumulatedContent = "";
    let accumulatedCitations: Citation[] = [];

    try {
      await api.streamChat(
        {
          conversation_id: activeConversation?.id,
          message: userText,
          model: model,
          use_rag: useRag,
          use_web_search: useWebSearch,
        },
        (event) => {
          if (event.type === "token" && event.token) {
            accumulatedContent += event.token;
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? {
                      ...msg,
                      content: accumulatedContent,
                      model: event.model || msg.model,
                    }
                  : msg
              )
            );
          } else if (event.type === "citation" && event.citations) {
            accumulatedCitations = event.citations;
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, sources: accumulatedCitations }
                  : msg
              )
            );
          } else if (event.type === "done") {
            if (event.title && event.conversation_id) {
              onTitleUpdated(event.conversation_id, event.title);
            }
            if (!activeConversation && event.conversation_id) {
              onConversationCreated({
                id: event.conversation_id,
                user_id: "",
                title: event.title || userText.slice(0, 25),
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              });
            }
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? {
                      ...msg,
                      id: event.message_id || msg.id,
                      isStreaming: false,
                    }
                  : msg
              )
            );
          } else if (event.type === "error") {
            accumulatedContent += `\n\n[Error: ${event.error}]`;
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, content: accumulatedContent, isStreaming: false }
                  : msg
              )
            );
          }
        },
        controller.signal
      );
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? {
                  ...msg,
                  content:
                    accumulatedContent ||
                    `Stream connection failed: ${err.message || "Unknown error"}`,
                  isStreaming: false,
                }
              : msg
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleRegenerateLast = () => {
    const lastUserIdx = messages
      .map((m) => m.role)
      .lastIndexOf("user");
    if (lastUserIdx !== -1) {
      const userMsg = messages[lastUserIdx];
      setMessages(messages.slice(0, lastUserIdx));
      handleSend(userMsg.content, documentCount > 0, selectedModel);
    }
  };

  const exportAsMarkdown = () => {
    const title = activeConversation?.title || "MasterChat Transcript";
    const dateStr = new Date().toLocaleString();
    let md = `# ${title}\n*Exported from MasterChat on ${dateStr}*\n\n---\n\n`;

    messages.forEach((m) => {
      if (m.role === "user") {
        md += `### 👤 User\n\n${m.content}\n\n`;
      } else if (m.role === "assistant") {
        md += `### 🤖 Assistant (${m.model || selectedModel})\n\n${m.content}\n\n`;
        if (m.sources && m.sources.length > 0) {
          md += `**Grounding Citations & References:**\n`;
          m.sources.forEach((s, idx) => {
            const pageStr = s.page ? ` (Page ${s.page})` : "";
            const urlStr = s.url ? ` - [Visit Link](${s.url})` : "";
            md += `- [${idx + 1}] **${s.filename}**${pageStr}${urlStr}: "${s.text.slice(0, 150)}..."\n`;
          });
          md += `\n`;
        }
      }
      md += `---\n\n`;
    });

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, "-") || "chat"}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
    setExportSuccess("EXPORTED MD");
    setTimeout(() => setExportSuccess(null), 2500);
  };

  const exportAsText = () => {
    const title = activeConversation?.title || "MasterChat Transcript";
    const dateStr = new Date().toLocaleString();
    let text = `========================================================\n${title}\nExported on: ${dateStr}\n========================================================\n\n`;

    messages.forEach((m) => {
      const sender = m.role === "user" ? "USER" : `ASSISTANT (${m.model || selectedModel})`;
      text += `[${sender} - ${new Date(m.created_at).toLocaleTimeString()}]:\n${m.content}\n\n`;
      if (m.sources && m.sources.length > 0) {
        text += `References:\n`;
        m.sources.forEach((s, idx) => {
          text += `  [${idx + 1}] ${s.filename}${s.page ? ` (p.${s.page})` : ""}${s.url ? ` <${s.url}>` : ""}\n`;
        });
        text += `\n`;
      }
      text += `--------------------------------------------------------\n\n`;
    });

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, "-") || "chat"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportMenu(false);
    setExportSuccess("EXPORTED TXT");
    setTimeout(() => setExportSuccess(null), 2500);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-neu-base border border-white/60 shadow-neu-lg rounded-3xl">
      {/* Soft UI Top Navigation Header Bar */}
      <header className="flex items-center justify-between px-3 sm:px-5 py-3 bg-neu-base border-b border-slate-300/40 z-20 select-none">
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Sidebar Toggle Button */}
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="flex items-center justify-center p-2 bg-neu-base hover:text-neu-accent text-slate-700 border border-white/60 shadow-neu-sm active:shadow-neu-inset-sm cursor-pointer rounded-xl transition-all"
              title={isSidebarCollapsed ? "Expand sidebar (Cmd+B)" : "Collapse sidebar (Cmd+B)"}
              aria-label="Toggle sidebar"
            >
              <PanelLeft className="w-4 h-4 stroke-[2.2]" />
            </button>
          )}

          {/* Model Selector Section */}
          <div className="flex items-center gap-2">
            <ModelSelector
              selectedModel={selectedModel}
              onSelectModel={setSelectedModel}
              placement="bottom"
            />
          </div>

          {/* Active Conversation Title */}
          <div className="hidden md:flex items-center gap-1.5 pl-3 border-l border-slate-300/60 text-xs font-medium text-slate-500 truncate max-w-[260px]">
            <span className="truncate">{activeConversation?.title || "New Session"}</span>
          </div>
        </div>

        {/* Right Header Status, Export & Knowledge Base Button */}
        <div className="flex items-center gap-2">
          {/* Export Dropdown Menu */}
          {messages.length > 0 && (
            <div className="relative" ref={exportRef}>
              <button
                type="button"
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-neu-base hover:text-neu-accent text-slate-700 font-semibold text-xs border border-white/60 shadow-neu-sm active:shadow-neu-inset-sm transition-all cursor-pointer rounded-xl"
                title="Export conversation transcript"
              >
                {exportSuccess ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.5] text-emerald-600" />
                ) : (
                  <Download className="w-3.5 h-3.5 stroke-[2.2]" />
                )}
                <span>{exportSuccess || "Export"}</span>
              </button>

              {showExportMenu && (
                <div className="absolute right-0 top-full mt-2 w-56 p-2 bg-neu-base border border-white/70 shadow-neu-xl z-50 rounded-2xl">
                  <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-300/40 mb-1.5">
                    Export Archive
                  </div>
                  <button
                    type="button"
                    onClick={exportAsMarkdown}
                    className="w-full text-left px-2.5 py-2 text-xs font-semibold hover:shadow-neu-sm flex items-center gap-2.5 text-slate-700 hover:text-slate-900 cursor-pointer transition-all rounded-xl mb-1"
                  >
                    <FileDown className="w-4 h-4 text-neu-accent flex-shrink-0" />
                    <div>
                      <div className="font-bold text-xs">Markdown (.md)</div>
                      <div className="text-[10px] text-slate-400">Formatted citations & code</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={exportAsText}
                    className="w-full text-left px-2.5 py-2 text-xs font-semibold hover:shadow-neu-sm flex items-center gap-2.5 text-slate-700 hover:text-slate-900 cursor-pointer transition-all rounded-xl"
                  >
                    <FileText className="w-4 h-4 text-neu-accent flex-shrink-0" />
                    <div>
                      <div className="font-bold text-xs">Plain Text (.txt)</div>
                      <div className="text-[10px] text-slate-400">Raw conversation dump</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Knowledge Base Button */}
          {documentCount > 0 ? (
            <button
              type="button"
              onClick={onOpenDocuments}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-neu-base text-slate-700 border border-white/60 shadow-neu-sm hover:shadow-neu active:shadow-neu-inset-sm text-xs font-semibold transition-all cursor-pointer rounded-xl"
              title="Click to view Knowledge Base documents"
            >
              <FileText className="w-3.5 h-3.5 text-neu-accent" />
              <span className="truncate max-w-[120px] sm:max-w-[180px]">
                {activeDocumentName || `${documentCount} Docs`}
              </span>
              <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700">
                RAG On
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenDocuments}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-neu-base text-slate-700 border border-white/60 shadow-neu-sm hover:shadow-neu active:shadow-neu-inset-sm text-xs font-semibold transition-all cursor-pointer rounded-xl"
            >
              <Database className="w-3.5 h-3.5 text-neu-accent" />
              <span className="hidden sm:inline">Knowledge Base</span>
            </button>
          )}
        </div>
      </header>

      {/* Scrollable Message List */}
      <MessageList
        messages={messages}
        isStreaming={isStreaming}
        onRegenerateLast={handleRegenerateLast}
        onSelectPrompt={(prompt) => handleSend(prompt, documentCount > 0, selectedModel)}
      />

      {/* Brutalist Message Console */}
      <MessageInput
        onSend={handleSend}
        onStop={handleStopStream}
        onOpenDocuments={onOpenDocuments}
        isStreaming={isStreaming}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
        hasDocuments={documentCount > 0}
        activeDocumentName={activeDocumentName}
      />
    </div>
  );
};
