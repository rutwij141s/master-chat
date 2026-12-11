"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, X, Globe } from "lucide-react";
import { Citation } from "@/lib/types";

interface CitationPopoverProps {
  citation: Citation;
  index: number;
}

export const CitationPopover: React.FC<CitationPopoverProps> = ({ citation, index }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const isWeb = Boolean(citation.url) || citation.doc_id === "web";

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(citation.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="relative inline-block my-1 mr-1.5">
      {/* Soft UI Citation Chip */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold border border-white/60 bg-neu-base text-slate-700 shadow-neu-sm hover:shadow-neu active:shadow-neu-inset-sm transition-all select-none cursor-pointer rounded-full"
      >
        {isWeb ? (
          <Globe className="w-3 h-3 text-neu-accent" />
        ) : (
          <FileText className="w-3 h-3 text-neu-accent" />
        )}
        <span className="truncate max-w-[120px]">{citation.filename}</span>
        {citation.page && <span className="text-slate-400">p.{citation.page}</span>}
        <span className="px-1.5 py-0.2 rounded-full bg-neu-accent text-white text-[9px] font-bold">
          {index + 1}
        </span>
      </button>

      {/* Soft UI Popover */}
      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className="absolute left-0 bottom-full mb-2 z-50 w-80 sm:w-96"
            >
              <div className="p-4 bg-neu-base border border-white/70 shadow-neu-xl rounded-2xl text-slate-800">
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-300/40 mb-2.5">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="p-1.5 rounded-xl bg-neu-base shadow-neu-inset-sm text-neu-accent">
                      {isWeb ? <Globe className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold truncate text-slate-800">
                        {citation.filename}
                      </p>
                      <p className="text-[10px] font-medium text-slate-500">
                        {isWeb
                          ? "Live Web Grounding"
                          : citation.page
                          ? `Page ${citation.page}`
                          : "Document Chunk"}
                        {citation.score !== undefined &&
                          ` • ${(citation.score * 100).toFixed(0)}% relevance`}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-xl bg-neu-base text-slate-500 hover:text-slate-900 shadow-neu-sm transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-neu-base shadow-neu-inset-sm text-xs text-slate-700 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap">
                  {citation.text}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 text-[11px] font-semibold">
                  {citation.url ? (
                    <a
                      href={citation.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 rounded-full bg-neu-accent text-white hover:opacity-95 transition-opacity"
                    >
                      Open Source ↗
                    </a>
                  ) : (
                    <span className="text-slate-400 text-[10px]">Ingested via RAG pipeline</span>
                  )}
                  <button
                    onClick={handleCopy}
                    className="px-3 py-1 rounded-full bg-neu-base border border-white/60 text-slate-700 shadow-neu-sm active:shadow-neu-inset-sm transition-all cursor-pointer"
                  >
                    {copied ? "Copied" : "Copy Excerpt"}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
