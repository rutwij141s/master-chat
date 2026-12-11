"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  variant?: "surface" | "subtle" | "floating";
  lensEffect?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  variant = "surface",
  lensEffect = false,
  ...props
}) => {
  const variantStyles = {
    surface:
      "bg-neu-base border border-white/60 shadow-neu rounded-2xl",
    subtle:
      "bg-neu-base border border-white/40 shadow-neu-sm rounded-2xl",
    floating:
      "bg-neu-base border border-white/60 shadow-neu-lg hover:shadow-neu-xl hover:-translate-y-0.5 transition-all duration-200 rounded-3xl",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className={cn(
        "relative overflow-hidden transition-all duration-200",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {lensEffect && (
        <div className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.8),transparent_60%)]" />
      )}
      {children}
    </motion.div>
  );
};

export const BrutalCard = GlassCard;
