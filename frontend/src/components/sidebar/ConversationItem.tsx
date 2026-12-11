"use client";

import React, { useState } from "react";
import { MessageSquare, Trash2, Edit3, Check, X } from "lucide-react";
import { Conversation } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: (id: string) => void;
  onRename?: (id: string, newTitle: string) => void;
  isCollapsed?: boolean;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isActive,
  onSelect,
  onDelete,
  onRename,
  isCollapsed = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(conversation.title);

  const handleSaveRename = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    if (onRename && title.trim() !== conversation.title) {
      onRename(conversation.id, title.trim());
    }
    setIsEditing(false);
  };

  if (isCollapsed) {
    return (
      <button
        onClick={onSelect}
        className={cn(
          "w-10 h-10 mx-auto flex items-center justify-center transition-all cursor-pointer rounded-xl relative group border border-white/50",
          isActive
            ? "bg-neu-base text-neu-accent shadow-neu-inset-sm"
            : "bg-neu-base text-slate-500 hover:text-slate-800 shadow-neu-sm"
        )}
        title={conversation.title || "Untitled Session"}
      >
        <MessageSquare className="w-4 h-4 stroke-[2.2]" />
      </button>
    );
  }

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onSelect}
      className={cn(
        "group relative flex items-center justify-between px-3 py-2 cursor-pointer transition-all duration-150 select-none rounded-xl border",
        isActive
          ? "bg-neu-base border-white/60 text-neu-accent font-semibold shadow-neu-inset-sm"
          : "bg-transparent border-transparent hover:bg-neu-base hover:border-white/50 text-slate-600 hover:text-slate-900 hover:shadow-neu-sm"
      )}
    >
      <div className="flex items-center gap-2.5 overflow-hidden flex-1 mr-2">
        <MessageSquare
          className={cn(
            "w-3.5 h-3.5 flex-shrink-0 stroke-[2.2]",
            isActive ? "text-neu-accent" : "text-slate-400 group-hover:text-slate-600"
          )}
        />

        {isEditing ? (
          <input
            type="text"
            value={title}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveRename(e);
              if (e.key === "Escape") setIsEditing(false);
            }}
            autoFocus
            className="w-full bg-neu-base px-2 py-0.5 text-xs font-medium text-slate-800 rounded-lg shadow-neu-inset-sm focus:outline-none"
          />
        ) : (
          <span className="truncate text-xs font-medium">
            {conversation.title || "Untitled Session"}
          </span>
        )}
      </div>

      {/* Actions (Rename / Delete) */}
      <div className="flex items-center gap-1">
        {isEditing ? (
          <div className="flex items-center gap-1">
            <button
              onClick={handleSaveRename}
              className="p-1 rounded-lg bg-neu-base text-emerald-600 shadow-neu-sm hover:scale-105 transition-all"
              title="Save"
            >
              <Check className="w-3 h-3 stroke-[2.5]" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(false);
              }}
              className="p-1 rounded-lg bg-neu-base text-rose-600 shadow-neu-sm hover:scale-105 transition-all"
              title="Cancel"
            >
              <X className="w-3 h-3 stroke-[2.5]" />
            </button>
          </div>
        ) : (
          (isHovered || isActive) && (
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                }}
                className="p-1 rounded-lg bg-neu-base text-slate-500 hover:text-slate-900 shadow-neu-sm transition-all"
                title="Rename chat"
              >
                <Edit3 className="w-3 h-3 stroke-[2.2]" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm("Delete this conversation?")) {
                    onDelete(conversation.id);
                  }
                }}
                className="p-1 rounded-lg bg-neu-base text-slate-500 hover:text-rose-600 shadow-neu-sm transition-all"
                title="Delete chat"
              >
                <Trash2 className="w-3 h-3 stroke-[2.2]" />
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
};
