"use client";

import React from "react";
import { motion } from "framer-motion";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface PillTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string;
}

interface PillTabsProps<T extends string = string> {
  items: PillTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  layoutId?: string;
  size?: "sm" | "md";
  fullWidth?: boolean;
  className?: string;
}

export function PillTabs<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel,
  layoutId,
  size = "md",
  fullWidth = false,
  className,
}: PillTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={twMerge(
        clsx(
          "inline-flex items-center gap-1 p-1.5 rounded-full bg-white border border-black/6 shadow-[0_2px_10px_-2px_rgba(28,30,38,0.08)] max-w-full overflow-x-auto",
          fullWidth && "flex w-full sm:grid",
          className
        )
      )}
      style={
        fullWidth
          ? { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }
          : undefined
      }
    >
      {items.map((item) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={clsx(
              "relative inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] whitespace-nowrap shrink-0 cursor-pointer select-none",
              "transition-colors duration-150 ease-out active:scale-[0.96]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1E26]",
              size === "sm"
                ? "min-h-[38px] sm:min-h-[34px] px-3.5 py-1.5 text-xs"
                : "min-h-[42px] sm:min-h-[40px] px-4 py-2 text-xs sm:text-sm",
              isActive
                ? "text-white"
                : "text-[#475569] hover:text-[#1C1E26]"
            )}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-[#1C1E26] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_8px_-2px_rgba(28,30,38,0.28)]"
                transition={{ type: "spring", duration: 0.4, bounce: 0 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.icon && (
                <span className="inline-flex items-center text-[15px]">{item.icon}</span>
              )}
              <span>{item.label}</span>
              {item.badge && (
                <span
                  className={clsx(
                    "text-[10px] px-1.5 py-0.5 rounded-full font-semibold",
                    isActive
                      ? "bg-white/15 text-white"
                      : "bg-[#F3EFE6] text-[#475569]"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
