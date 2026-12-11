"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassButtonProps extends HTMLMotionProps<"button"> {
  variant?: "primary" | "glass" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  variant = "glass",
  size = "md",
  children,
  className,
  disabled = false,
  ...props
}) => {
  const baseStyles =
    "relative inline-flex items-center justify-center font-semibold tracking-wide select-none focus:outline-none disabled:opacity-45 disabled:pointer-events-none rounded-xl transition-all duration-200 border border-white/50";

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs gap-1.5 shadow-neu-sm",
    md: "px-4 py-2 text-xs sm:text-sm gap-2 shadow-neu-sm",
    lg: "px-6 py-3 text-sm sm:text-base gap-2.5 shadow-neu",
    icon: "h-9 w-9 p-0 items-center justify-center shadow-neu-sm",
  };

  const variantStyles = {
    primary:
      "bg-neu-accent text-white font-semibold border-white/30 hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 shadow-neu-sm",
    glass:
      "bg-neu-base text-slate-800 hover:-translate-y-0.5 hover:shadow-neu active:shadow-neu-inset-sm active:translate-y-0",
    ghost:
      "bg-transparent border-transparent shadow-none hover:bg-neu-base hover:shadow-neu-sm text-slate-700 active:shadow-neu-inset-sm",
    danger:
      "bg-rose-500 text-white font-semibold border-rose-400/40 hover:bg-rose-600 hover:-translate-y-0.5 active:translate-y-0 shadow-neu-sm",
  };

  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      transition={{ type: "spring", stiffness: 450, damping: 24 }}
      disabled={disabled}
      className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export const BrutalButton = GlassButton;
