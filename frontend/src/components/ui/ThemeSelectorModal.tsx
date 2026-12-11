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
      title="Theme Colors"
      maxWidth="max-w-lg"
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-1">
        {THEMES.map((theme) => {
          const isActive = theme.id === activeThemeId;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => handleSelectTheme(theme.id)}
              aria-label={theme.name}
              title={theme.name}
              className={cn(
                "h-24 p-3 rounded-2xl transition-all duration-200 relative flex flex-col items-center justify-center gap-2.5 cursor-pointer border border-white/70",
                isActive
                  ? "shadow-neu-inset ring-2 ring-neu-accent/60 scale-[0.98]"
                  : "shadow-neu-sm hover:shadow-neu hover:-translate-y-0.5"
              )}
              style={{ backgroundColor: theme.colors.bg }}
            >
              {/* Accent Color Orb */}
              <div
                className="w-9 h-9 rounded-full shadow-md flex items-center justify-center border-2 border-white/80 transition-transform"
                style={{ backgroundColor: theme.colors.accent }}
              >
                {isActive && <Check className="w-4 h-4 text-white stroke-[3]" />}
              </div>

              {/* Dual-tone Color Bar */}
              <div className="w-12 h-2 rounded-full overflow-hidden flex shadow-inner bg-black/5">
                <div className="w-1/2 h-full" style={{ backgroundColor: theme.colors.bg }} />
                <div className="w-1/2 h-full" style={{ backgroundColor: theme.colors.accent }} />
              </div>
            </button>
          );
        })}
      </div>
    </GlassModal>
  );
};
