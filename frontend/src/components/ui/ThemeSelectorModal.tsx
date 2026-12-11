"use client";

import React, { useState, useEffect } from "react";
import { Check } from "lucide-react";
import { GlassModal } from "./GlassModal";
import { THEMES, getStoredTheme, applyTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

interface ThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeThemeId, setActiveThemeId] = useState<string>("opal-crisp");

  useEffect(() => {
    if (isOpen) {
      setActiveThemeId(getStoredTheme());
    }
  }, [isOpen]);

  const handleSelectTheme = (themeId: string) => {
    setActiveThemeId(themeId);
    applyTheme(themeId);
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title="Soft UI Theme Palette"
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-300/40 gap-2">
          <p className="text-xs font-medium text-slate-600">
            Select a sculpted Soft UI color system with harmonious dual-light shadows and pastel surfaces.
          </p>
          <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-neu-base shadow-neu-inset-sm text-slate-700 shrink-0 self-start sm:self-auto">
            8 Soft Themes
          </span>
        </div>

        {/* Theme Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto p-1">
          {THEMES.map((theme) => {
            const isActive = theme.id === activeThemeId;
            return (
              <button
                key={theme.id}
                onClick={() => handleSelectTheme(theme.id)}
                className={cn(
                  "p-4 text-left transition-all duration-200 rounded-2xl relative flex flex-col justify-between gap-3 group cursor-pointer border border-white/60",
                  isActive
                    ? "bg-neu-base shadow-neu-inset ring-2 ring-neu-accent/40"
                    : "bg-neu-base shadow-neu-sm hover:shadow-neu hover:-translate-y-0.5"
                )}
              >
                {/* Header: Name & Swatch */}
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center rounded-full p-0.5 bg-white/60 shadow-neu-sm overflow-hidden gap-0.5">
                      <span
                        className="w-4 h-4 rounded-full border border-black/5"
                        style={{ backgroundColor: theme.colors.bg }}
                      />
                      <span
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: theme.colors.accent }}
                      />
                    </div>
                    <span className="font-bold text-sm text-slate-800">
                      {theme.name}
                    </span>
                  </div>

                  <div>
                    {isActive ? (
                      <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-neu-accent text-white flex items-center gap-1 shadow-sm">
                        <Check className="w-3 h-3 stroke-[3]" />
                        Active
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 text-[10px] font-semibold rounded-full bg-neu-base shadow-neu-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                        Select
                      </span>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-600 leading-relaxed">
                  {theme.description}
                </p>

                {/* Bottom Palette Stripe preview */}
                <div className="w-full h-2 rounded-full overflow-hidden flex shadow-neu-inset-sm">
                  <div className="w-1/2 h-full" style={{ backgroundColor: theme.colors.bg }} />
                  <div className="w-1/2 h-full" style={{ backgroundColor: theme.colors.accent }} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </GlassModal>
  );
};
