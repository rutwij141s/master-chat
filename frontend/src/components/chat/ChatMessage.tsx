"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Copy,
  Check,
  RotateCw,
  ThumbsUp,
  ThumbsDown,
  Edit2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Message } from "@/lib/types";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { CitationPopover } from "./CitationPopover";
import { cn } from "@/lib/utils";

interface ChatMessageProps {
  message: Message;
  onRegenerate?: () => void;
  onEdit?: (newContent: string) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onRegenerate,
  onEdit,
}) => {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleToggleSpeak = () => {
    if (typeof window === "undefined") return;

    if (isPlayingAudio) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setIsPlayingAudio(false);
      return;
    }

    const plainText = message.content
      .replace(/!\[.*?\]\(.*?\)/g, "")
      .replace(/\[(.*?)\]\(.*?\)/g, "$1")
      .replace(/[`*#_~]/g, "")
      .trim();

    if (!plainText) return;

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(plainText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsPlayingAudio(true);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveEdit = () => {
    if (onEdit && editContent.trim() !== message.content) {
      onEdit(editContent);
    }
    setIsEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      className={cn(
        "group flex w-full gap-2 sm:gap-3 py-2 px-1 sm:px-2",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {/* Assistant Logo Badge */}
      {!isUser && (
        <div className="flex-shrink-0 mt-1">
          <div className="w-8 h-8 rounded-xl border border-white/60 bg-neu-base flex items-center justify-center shadow-neu-sm">
            <img
              src="/logo.png"
              alt="MasterChat"
              className="w-5 h-5 object-contain"
            />
          </div>
        </div>
      )}

      {/* Message Bubble Container */}
      <div className={cn("flex flex-col max-w-[90%] sm:max-w-[82%]", isUser && "items-end")}>
        {/* Header Metadata Tag */}
        <div className="flex items-center gap-1.5 mb-1.5 px-1 text-[11px] font-medium text-slate-400">
          <span>{isUser ? "You" : (message.model || "MasterChat")}</span>
          <span>•</span>
          <span>{new Date(message.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
        </div>

        {/* Message Soft UI Box Body */}
        {isEditing ? (
          <div className="w-full flex flex-col gap-2.5 p-3.5 bg-neu-base border border-white/60 shadow-neu rounded-2xl">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full bg-neu-base resize-none focus:outline-none text-xs sm:text-sm rounded-xl shadow-neu-inset-sm p-2.5 text-slate-800"
              rows={3}
              autoFocus
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 font-semibold rounded-xl bg-neu-base text-slate-600 shadow-neu-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-3 py-1.5 font-semibold rounded-xl bg-neu-accent text-white shadow-neu-sm"
              >
                Save & Resend
              </button>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              "px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl transition-all",
              isUser
                ? "bg-neu-accent text-white font-medium shadow-neu-sm"
                : "bg-neu-base border border-white/60 text-slate-800 shadow-neu-sm"
            )}
          >
            {isUser ? (
              <p className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed">{message.content}</p>
            ) : (
              <MarkdownRenderer content={message.content} />
            )}

            {/* Citations section if present */}
            {message.sources && message.sources.length > 0 && (
              <div className="mt-3 pt-2.5 border-t border-slate-300/40">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-neu-accent inline-block" />
                  <span>Grounding Citations</span>
                </p>
                <div className="flex flex-wrap items-center gap-1">
                  {message.sources.map((cit, idx) => (
                    <CitationPopover key={cit.chunk_id || idx} citation={cit} index={idx} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Message Actions Bar */}
        {!isEditing && (
          <div
            className={cn(
              "flex items-center gap-1.5 mt-1.5 opacity-75 group-hover:opacity-100 transition-opacity duration-150 text-slate-500",
              isUser ? "justify-end" : "justify-start"
            )}
          >
            <button
              onClick={handleCopy}
              title="Copy message"
              className="p-1.5 rounded-lg bg-neu-base hover:text-slate-900 transition-all shadow-neu-sm active:shadow-neu-inset-sm cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 stroke-[2.5] text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            {isUser ? (
              <button
                onClick={() => setIsEditing(true)}
                title="Edit message"
                className="p-1.5 rounded-lg bg-neu-base hover:text-slate-900 transition-all shadow-neu-sm active:shadow-neu-inset-sm cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={handleToggleSpeak}
                  title={isPlayingAudio ? "Stop speaking" : "Read aloud (Text-to-Speech)"}
                  className={cn(
                    "p-1.5 rounded-lg bg-neu-base hover:text-slate-900 transition-all shadow-neu-sm active:shadow-neu-inset-sm cursor-pointer",
                    isPlayingAudio && "shadow-neu-inset-sm text-neu-accent"
                  )}
                >
                  {isPlayingAudio ? (
                    <VolumeX className="w-3.5 h-3.5 animate-pulse text-neu-accent" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>
                {onRegenerate && (
                  <button
                    onClick={onRegenerate}
                    title="Regenerate response"
                    className="p-1.5 rounded-lg bg-neu-base hover:text-slate-900 transition-all shadow-neu-sm active:shadow-neu-inset-sm cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setFeedback(feedback === "up" ? null : "up")}
                  title="Helpful"
                  className={cn(
                    "p-1.5 rounded-lg bg-neu-base hover:text-emerald-600 transition-all shadow-neu-sm cursor-pointer",
                    feedback === "up" && "shadow-neu-inset-sm text-emerald-600"
                  )}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setFeedback(feedback === "down" ? null : "down")}
                  title="Unhelpful"
                  className={cn(
                    "p-1.5 rounded-lg bg-neu-base hover:text-rose-600 transition-all shadow-neu-sm cursor-pointer",
                    feedback === "down" && "shadow-neu-inset-sm text-rose-600"
                  )}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};
