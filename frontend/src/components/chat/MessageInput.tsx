"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  ArrowUp,
  Paperclip,
  Database,
  StopCircle,
  FileText,
  Sparkles,
  Globe,
  Mic,
  MicOff,
  Users,
} from "lucide-react";
import { ModelSelector } from "./ModelSelector";
import { cn } from "@/lib/utils";

interface MessageInputProps {
  onSend: (message: string, useRag: boolean, model: string, useWebSearch?: boolean) => void;
  onStop?: () => void;
  onOpenDocuments: () => void;
  isStreaming: boolean;
  selectedModel: string;
  onSelectModel: (model: string) => void;
  hasDocuments?: boolean;
  activeDocumentName?: string | null;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  onStop,
  onOpenDocuments,
  isStreaming,
  selectedModel,
  onSelectModel,
  hasDocuments = false,
  activeDocumentName,
}) => {
  const [input, setInput] = useState("");
  const [useRag, setUseRag] = useState(false);
  const [useWebSearch, setUseWebSearch] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (hasDocuments) {
      setUseRag(true);
    }
  }, [hasDocuments]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const toggleListening = () => {
    if (typeof window === "undefined") return;

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech-to-Text recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      let initialText = input;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentTranscript += event.results[i][0].transcript;
        }
        setInput(initialText ? `${initialText} ${currentTranscript.trim()}` : currentTranscript.trim());
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error("Failed to start speech recognition", e);
      setIsListening(false);
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = (textToSend?: string) => {
    const text = (textToSend !== undefined ? textToSend : input).trim();
    if (!text || isStreaming) return;
    onSend(text, useRag, selectedModel, useWebSearch);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleQuickSummarize = () => {
    const docName = activeDocumentName || "the uploaded document";
    const prompt = `Summarize ${docName} thoroughly. Provide an executive summary, key sections, main purpose, and core takeaways based on the document.`;
    handleSend(prompt);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 pb-3">
      {/* Quick Action Chips: Documents */}
      {hasDocuments && (
        <div className="flex items-center gap-2 mb-2.5 px-1 flex-wrap text-xs">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/60 bg-neu-base text-slate-700 font-semibold shadow-neu-sm">
            <FileText className="w-3.5 h-3.5 text-neu-accent" />
            <span className="truncate max-w-[160px] sm:max-w-[240px]">
              {activeDocumentName || "Knowledge Base Ready"}
            </span>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 font-bold">
              RAG Active
            </span>
          </div>

          <button
            type="button"
            onClick={handleQuickSummarize}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neu-accent hover:opacity-95 text-white font-semibold text-xs shadow-neu-sm active:scale-95 transition-all cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>Summarize Doc</span>
          </button>
        </div>
      )}

      {/* Soft UI Console Composer */}
      <div className="bg-neu-base border border-white/65 shadow-neu-lg p-3 sm:p-3.5 relative z-30 rounded-2xl">
        {/* Multiline Input Textarea */}
        <div className="rounded-xl bg-neu-base shadow-neu-inset-sm px-3 py-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedModel === "debate"
                ? "Command Council: Enter query for multi-model consensus..."
                : hasDocuments
                ? "Ask a question or summarize your uploaded documents..."
                : useWebSearch
                ? "Ask anything with real-time web grounding..."
                : "Ask MasterChat anything..."
            }
            rows={1}
            className="w-full bg-transparent text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 resize-none focus:outline-none max-h-44 leading-relaxed"
          />
        </div>

        {/* Action Controls Toolbar */}
        <div className="flex items-center justify-between pt-2.5 px-0.5 mt-1 gap-2">
          {/* Left Controls: Model Picker + Debate + RAG + Web + Docs */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <ModelSelector
              selectedModel={selectedModel}
              onSelectModel={onSelectModel}
              placement="top"
            />

            {/* Debate Chat Mode Toggle */}
            <button
              type="button"
              onClick={() => onSelectModel(selectedModel === "debate" ? "gpt-4o" : "debate")}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold border border-white/60 transition-all cursor-pointer select-none rounded-xl",
                selectedModel === "debate"
                  ? "bg-neu-base shadow-neu-inset-sm text-neu-accent"
                  : "bg-neu-base shadow-neu-sm text-slate-600 hover:text-slate-900"
              )}
              title="Debate Chat: Consult 4 AI models simultaneously"
            >
              <Users className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Council</span>
              <span className={cn(
                "text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full",
                selectedModel === "debate" ? "bg-neu-accent text-white" : "bg-slate-200/70 text-slate-600"
              )}>
                {selectedModel === "debate" ? "On" : "Off"}
              </span>
            </button>

            {/* RAG Toggle */}
            <button
              type="button"
              onClick={() => setUseRag(!useRag)}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold border border-white/60 transition-all cursor-pointer select-none rounded-xl",
                useRag
                  ? "bg-neu-base shadow-neu-inset-sm text-neu-accent"
                  : "bg-neu-base shadow-neu-sm text-slate-600 hover:text-slate-900"
              )}
              title={useRag ? "Document Grounding is ON" : "Turn ON to ground with uploaded documents"}
            >
              <Database className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">RAG</span>
              <span className={cn(
                "text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full",
                useRag ? "bg-neu-accent text-white" : "bg-slate-200/70 text-slate-600"
              )}>
                {useRag ? "On" : "Off"}
              </span>
            </button>

            {/* Web Search Toggle */}
            <button
              type="button"
              onClick={() => setUseWebSearch(!useWebSearch)}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold border border-white/60 transition-all cursor-pointer select-none rounded-xl",
                useWebSearch
                  ? "bg-neu-base shadow-neu-inset-sm text-emerald-600"
                  : "bg-neu-base shadow-neu-sm text-slate-600 hover:text-slate-900"
              )}
              title={useWebSearch ? "Web Search Grounding is ON" : "Turn ON to search the web live"}
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Web</span>
              <span className={cn(
                "text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full",
                useWebSearch ? "bg-emerald-500 text-white" : "bg-slate-200/70 text-slate-600"
              )}>
                {useWebSearch ? "On" : "Off"}
              </span>
            </button>

            {/* File Attach / Document Library Button */}
            <button
              type="button"
              onClick={onOpenDocuments}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-neu-base text-slate-600 hover:text-slate-900 border border-white/60 shadow-neu-sm active:shadow-neu-inset-sm transition-all select-none cursor-pointer rounded-xl"
              title="Manage knowledge documents"
            >
              <Paperclip className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Docs</span>
            </button>
          </div>

          {/* Right Control: Dictation Mic & Send/Stop Button */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Voice Dictation (Speech-to-Text) Button */}
            <button
              type="button"
              onClick={toggleListening}
              className={cn(
                "w-9 h-9 flex items-center justify-center border border-white/60 transition-all cursor-pointer rounded-xl",
                isListening
                  ? "bg-rose-500 text-white shadow-neu-sm animate-pulse"
                  : "bg-neu-base text-slate-600 hover:text-slate-900 shadow-neu-sm active:shadow-neu-inset-sm"
              )}
              title={
                isListening
                  ? "Listening... Click to stop (Speech-to-Text)"
                  : "Dictate with voice (Speech-to-Text)"
              }
            >
              {isListening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>

            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                className="w-9 h-9 flex items-center justify-center bg-rose-500 hover:bg-rose-600 text-white shadow-neu-sm active:scale-95 transition-all cursor-pointer rounded-xl"
                title="Stop streaming"
              >
                <StopCircle className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className={cn(
                  "w-9 h-9 flex items-center justify-center transition-all rounded-xl",
                  input.trim()
                    ? "bg-neu-accent hover:opacity-95 text-white shadow-neu-sm active:scale-95 cursor-pointer"
                    : "bg-neu-base shadow-neu-inset-sm text-slate-400 cursor-not-allowed"
                )}
                title="Send message (Enter)"
              >
                <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
