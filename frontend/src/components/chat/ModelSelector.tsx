"use client";

import React, { useState, useEffect } from "react";
import {
  ChevronDown,
  Sparkles,
  Cpu,
  Users,
  Compass,
  Zap,
  Globe,
  Check,
} from "lucide-react";
import { Model } from "@/lib/types";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ModelSelectorProps {
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
  placement?: "top" | "bottom";
  className?: string;
  compact?: boolean;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  onSelectModel,
  placement = "top",
  className,
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [models, setModels] = useState<Model[]>([
    {
      id: "debate",
      name: "Debate Chat (4-Model Council)",
      provider: "multi",
      description: "Collaborative debate among all 4 models consolidated into a refined consensus",
      context_window: 128000,
      is_default: false,
    },
    {
      id: "gpt-4o",
      name: "GPT-4o",
      provider: "openai",
      description: "Flagship high-intelligence omni model",
      context_window: 128000,
      is_default: true,
    },
    {
      id: "gpt-4o-mini",
      name: "GPT-4o Mini",
      provider: "openai",
      description: "Fast, efficient lightweight model",
      context_window: 128000,
      is_default: false,
    },
    {
      id: "gemini-2.5-flash-lite",
      name: "Gemini 2.5 Flash",
      provider: "gemini",
      description: "Google flagship fast multimodal model with 1M context",
      context_window: 1048576,
      is_default: false,
    },
    {
      id: "gemini-2.5-pro",
      name: "Gemini 2.5 Pro",
      provider: "gemini",
      description: "Google frontier intelligence model with 2M context",
      context_window: 2097152,
      is_default: false,
    },
    {
      id: "grok-2",
      name: "Grok 2",
      provider: "xai",
      description: "xAI state-of-the-art frontier model with deep reasoning & coding",
      context_window: 128000,
      is_default: false,
    },
    {
      id: "sonar-pro",
      name: "Perplexity Sonar Pro",
      provider: "perplexity",
      description: "Real-time web search intelligence with cited research",
      context_window: 200000,
      is_default: false,
    },
    {
      id: "sonar",
      name: "Perplexity Sonar",
      provider: "perplexity",
      description: "Fast web-grounded search assistant",
      context_window: 128000,
      is_default: false,
    },
  ]);

  useEffect(() => {
    api
      .getModels()
      .then((data) => {
        if (data && data.length > 0) {
          setModels(data);
        }
      })
      .catch(() => {});
  }, []);

  const current = models.find((m) => m.id === selectedModel) || models[0];

  const getProviderMeta = (m?: Model) => {
    const prov = (m?.provider || "").toLowerCase();
    const id = (m?.id || "").toLowerCase();

    if (id === "debate" || prov === "multi") {
      return {
        label: "Council",
        icon: <Users className="w-3 h-3 stroke-[2.2]" />,
        badge: "bg-neu-accent text-white font-semibold",
      };
    }
    if (prov === "gemini" || id.includes("gemini")) {
      return {
        label: "Google",
        icon: <Compass className="w-3 h-3 stroke-[2.2]" />,
        badge: "bg-sky-500/15 text-sky-700 font-semibold",
      };
    }
    if (prov === "xai" || id.includes("grok")) {
      return {
        label: "xAI",
        icon: <Zap className="w-3 h-3 stroke-[2.2]" />,
        badge: "bg-slate-800 text-white font-semibold",
      };
    }
    if (prov === "perplexity" || id.includes("sonar")) {
      return {
        label: "Perplexity",
        icon: <Globe className="w-3 h-3 stroke-[2.2]" />,
        badge: "bg-emerald-500/15 text-emerald-700 font-semibold",
      };
    }
    return {
      label: "OpenAI",
      icon: <Sparkles className="w-3 h-3 stroke-[2.2]" />,
      badge: "bg-indigo-500/15 text-indigo-700 font-semibold",
    };
  };

  const currentMeta = getProviderMeta(current);

  const dropdownClasses =
    placement === "bottom"
      ? "absolute left-0 top-full mt-2 z-50 w-80 max-w-[90vw]"
      : "absolute left-0 bottom-full mb-2 z-50 w-80 max-w-[90vw]";

  return (
    <div className={cn("relative inline-block", className)}>
      {/* Model Selector Button Pill */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select AI Model"
        aria-expanded={isOpen}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 transition-all select-none cursor-pointer rounded-xl border border-white/60 bg-neu-base shadow-neu-sm hover:shadow-neu active:shadow-neu-inset-sm text-xs font-semibold text-slate-800",
          isOpen && "shadow-neu-inset-sm"
        )}
      >
        <span className="p-1 rounded-lg bg-neu-base shadow-neu-inset-sm text-neu-accent">
          {currentMeta.icon}
        </span>
        <span className="truncate max-w-[140px]">{current?.name || "Select Model"}</span>
        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 text-slate-500 transition-transform duration-150",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {/* Soft UI Dropdown Menu */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          <div
            className={cn(
              dropdownClasses,
              "bg-neu-base border border-white/70 shadow-neu-xl p-2 rounded-2xl animate-in fade-in zoom-in-95 duration-100"
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 border-b border-slate-300/40 mb-1.5">
              <span>Select Engine ({models.length})</span>
              <span>Context</span>
            </div>

            {/* List */}
            <div className="max-h-72 overflow-y-auto space-y-1.5 p-0.5">
              {models.map((model) => {
                const isSelected = model.id === selectedModel;
                const meta = getProviderMeta(model);
                const ctxK = model.context_window
                  ? model.context_window >= 1000000
                    ? `${(model.context_window / 1000000).toFixed(0)}M`
                    : `${Math.round(model.context_window / 1000)}k`
                  : null;

                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => {
                      onSelectModel(model.id);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-start justify-between gap-2 p-2.5 text-left transition-all cursor-pointer rounded-xl border",
                      isSelected
                        ? "bg-neu-base border-white/60 text-slate-900 shadow-neu-inset-sm"
                        : "bg-transparent border-transparent hover:bg-neu-base hover:border-white/50 hover:shadow-neu-sm text-slate-700"
                    )}
                  >
                    <div className="flex items-start gap-2.5 overflow-hidden flex-1">
                      <div className="p-1.5 rounded-lg bg-neu-base shadow-neu-sm text-neu-accent shrink-0 mt-0.5">
                        {meta.icon}
                      </div>
                      <div className="flex flex-col overflow-hidden min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold truncate">
                            {model.name}
                          </span>
                          <span className={cn("text-[9px] px-1.5 py-0.5 rounded-full", meta.badge)}>
                            {meta.label}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-normal line-clamp-1 mt-0.5">
                          {model.description}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0 gap-1">
                      {ctxK && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-neu-base shadow-neu-inset-sm text-slate-600">
                          {ctxK}
                        </span>
                      )}
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 stroke-[2.5] text-neu-accent" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
