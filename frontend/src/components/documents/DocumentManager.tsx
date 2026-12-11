"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  UploadCloud,
  FileText,
  Trash2,
  Globe,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
} from "lucide-react";
import { DocumentItem } from "@/lib/types";
import { api } from "@/lib/api";
import { formatBytes, formatDate } from "@/lib/utils";
import { GlassModal } from "../ui/GlassModal";
import { GlassButton } from "../ui/GlassButton";
import { cn } from "@/lib/utils";

interface DocumentManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onDocumentCountChange?: (count: number) => void;
}

export const DocumentManager: React.FC<DocumentManagerProps> = ({
  isOpen,
  onClose,
  onDocumentCountChange,
}) => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = async () => {
    setIsLoading(true);
    try {
      const res = await api.getDocuments();
      setDocuments(res.documents);
      if (onDocumentCountChange) {
        onDocumentCountChange(res.total);
      }
    } catch (err: any) {
      console.error("Failed to load documents", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchDocuments();
    }
  }, [isOpen]);

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    try {
      await api.uploadDocument(file);
      await fetchDocuments();
    } catch (err: any) {
      setUploadError(err.message || "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleUrlUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setIsUploading(true);
    setUploadError(null);
    try {
      await api.uploadDocument(undefined, urlInput.trim());
      setUrlInput("");
      await fetchDocuments();
    } catch (err: any) {
      setUploadError(err.message || "Failed to ingest URL");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteDocument(id);
      setDocuments(documents.filter((d) => d.id !== id));
      if (onDocumentCountChange) {
        onDocumentCountChange(documents.length - 1);
      }
    } catch (err: any) {
      console.error("Delete failed", err);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <GlassModal isOpen={isOpen} onClose={onClose} title="Knowledge Base & Documents">
      <div className="space-y-5">
        {/* Drag and Drop Zone - Brutalist industrial dropzone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "p-7 border border-white/60 rounded-2xl transition-all text-center cursor-pointer flex flex-col items-center justify-center",
            isDragging
              ? "bg-neu-base shadow-neu-inset ring-2 ring-neu-accent/40 scale-[0.99]"
              : "bg-neu-base shadow-neu-sm hover:shadow-neu"
          )}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
                e.target.value = "";
              }
            }}
            accept=".pdf,.docx,.doc,.txt,.md,.markdown,.csv,.json"
            className="hidden"
          />

          <div className="w-12 h-12 rounded-2xl bg-neu-base shadow-neu-inset-sm text-neu-accent flex items-center justify-center mb-3">
            <UploadCloud className="w-6 h-6" />
          </div>

          <p className="text-xs font-bold text-slate-800">
            Click to Upload or Drag & Drop Documents
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Supports PDF, DOCX, TXT, MD, CSV, JSON (Up to 25MB)
          </p>
        </div>

        {/* URL Ingestion Form */}
        <form onSubmit={handleUrlUpload} className="flex gap-2.5">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Or enter a web page URL to crawl & index..."
              className="w-full pl-10 pr-3 py-2.5 text-xs border border-white/40 bg-neu-base rounded-xl shadow-neu-inset-sm focus:outline-none text-slate-800 placeholder:text-slate-400"
            />
          </div>
          <GlassButton
            type="submit"
            variant="primary"
            size="sm"
            disabled={!urlInput.trim() || isUploading}
          >
            Ingest URL
          </GlassButton>
        </form>

        {/* Upload State Feedback */}
        {isUploading && (
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-neu-base shadow-neu-inset-sm text-neu-accent text-xs font-semibold animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Parsing document, computing embeddings, and storing vector chunks...</span>
          </div>
        )}

        {uploadError && (
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-500/10 text-rose-700 text-xs font-semibold shadow-neu-sm">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Document List */}
        <div className="mt-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-300/40 text-xs font-bold text-slate-600">
            <span>Indexed Documents ({documents.length})</span>
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-neu-accent" />}
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto p-1 mt-2">
            {documents.length === 0 && !isLoading ? (
              <div className="p-6 text-center rounded-2xl shadow-neu-inset-sm text-xs text-slate-500">
                No documents indexed yet. Upload files to ground AI responses with RAG.
              </div>
            ) : (
              documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 rounded-2xl border border-white/60 bg-neu-base shadow-neu-sm text-xs hover:shadow-neu transition-all"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-9 h-9 rounded-xl bg-neu-base shadow-neu-inset-sm text-neu-accent flex items-center justify-center shrink-0">
                      {doc.file_type === "url" ? <Globe className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                    </div>
                    <div className="overflow-hidden">
                      <p className="font-bold text-slate-800 truncate max-w-[240px] sm:max-w-md">
                        {doc.filename}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
                        <span>{doc.file_size ? formatBytes(doc.file_size) : "Web Page"}</span>
                        <span>•</span>
                        <span>{doc.chunk_count} chunks</span>
                        <span>•</span>
                        <span>{formatDate(doc.created_at)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Status Pill */}
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        doc.status === "indexed"
                          ? "bg-emerald-500/15 text-emerald-700"
                          : doc.status === "processing"
                          ? "bg-amber-500/15 text-amber-700 animate-pulse"
                          : "bg-rose-500/15 text-rose-700"
                      )}
                    >
                      {doc.status === "indexed" && <CheckCircle2 className="w-3 h-3" />}
                      {doc.status === "processing" && <Clock className="w-3 h-3" />}
                      {doc.status === "failed" && <AlertCircle className="w-3 h-3" />}
                      {doc.status}
                    </span>

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-2 rounded-xl border border-white/60 bg-neu-base text-slate-500 hover:text-rose-600 transition-all shadow-neu-sm active:shadow-neu-inset-sm cursor-pointer"
                      title="Delete document"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </GlassModal>
  );
};
