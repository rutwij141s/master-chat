"use client";

import React, { useRef, useEffect } from "react";
import { Sparkles, Compass, Lightbulb, Code2 } from "lucide-react";
import { Message } from "@/lib/types";
import { ChatMessage } from "./ChatMessage";

interface MessageListProps {
  messages: Message[];
  isStreaming: boolean;
  onRegenerateLast?: () => void;
  onSelectPrompt?: (text: string) => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isStreaming,
  onRegenerateLast,
  onSelectPrompt,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 text-center select-none overflow-y-auto">
        {/* Soft UI Hero Identity */}
        <div className="mb-6 flex flex-col items-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl border border-white/70 p-3 bg-neu-base shadow-neu-lg hover:-translate-y-0.5 transition-all flex items-center justify-center">
            <img
              src="/logo.png"
              alt="MasterChat"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-neu-base shadow-neu-inset-sm text-slate-600 text-[11px] font-semibold mt-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>MasterChat v2.0 • Developed by Rutwij Sudke</span>
          </div>
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-800 mb-3">
          How can I help you today?
        </h1>
        <p className="text-xs sm:text-sm font-medium text-slate-500 max-w-lg mb-8 leading-relaxed">
          Orchestrate multi-model debate, real-time document RAG, and intelligent tool agents in a calm Soft UI workspace.
        </p>

        {/* Suggested Starter Prompts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
          {[
            {
              icon: <Compass className="w-4 h-4 stroke-[2.2]" />,
              title: "Explore Quantum Computing",
              prompt: "Explain how quantum computers differ from classical binary computers in simple terms.",
              tag: "Science",
            },
            {
              icon: <Code2 className="w-4 h-4 stroke-[2.2]" />,
              title: "Concurrent Worker Pool",
              prompt: "Write a high-performance concurrent worker pool in Go with channels and graceful shutdown.",
              tag: "Systems",
            },
            {
              icon: <Lightbulb className="w-4 h-4 stroke-[2.2]" />,
              title: "Mathematical Logic",
              prompt: "Calculate (450 * 12) / sqrt(144) + 2^5 and explain the mathematical breakdown.",
              tag: "Logic",
            },
            {
              icon: <Sparkles className="w-4 h-4 stroke-[2.2]" />,
              title: "Document Knowledge Synthesis",
              prompt: "Upload a document to search and extract grounded answers with citations.",
              tag: "RAG",
            },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => onSelectPrompt && onSelectPrompt(item.prompt)}
              className="p-4 border border-white/60 bg-neu-base shadow-neu-sm hover:shadow-neu hover:-translate-y-0.5 active:shadow-neu-inset-sm active:translate-y-0 transition-all text-left flex flex-col justify-between gap-3 rounded-2xl cursor-pointer group"
            >
              <div className="flex items-center justify-between w-full">
                <div className="w-8 h-8 rounded-xl bg-neu-base shadow-neu-inset-sm flex items-center justify-center text-neu-accent">
                  {item.icon}
                </div>
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-neu-base shadow-neu-inset-sm text-slate-600">
                  {item.tag}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-800 group-hover:text-neu-accent transition-colors">
                  {item.title}
                </span>
                <span className="text-xs text-slate-500 font-normal line-clamp-2 mt-1">
                  {item.prompt}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-2 sm:px-6 py-4 space-y-3">
      <div className="max-w-4xl mx-auto space-y-3">
        {messages.map((message) => (
          <ChatMessage
            key={message.id}
            message={message}
            onRegenerate={onRegenerateLast}
          />
        ))}
        {isStreaming && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neu-base border border-white/60 text-slate-600 font-medium text-xs w-fit shadow-neu-sm animate-pulse">
            <span className="w-2 h-2 rounded-full bg-neu-accent inline-block animate-ping" />
            <span>Synthesizing response...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
