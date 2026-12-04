"use client";

import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export type IconButtonVariant = "soft" | "outline" | "dark" | "ghost" | "danger";
export type IconButtonSize = "sm" | "md" | "lg";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  soft: "btn-pill-soft text-[#1C1E26]",
  outline: "btn-pill-outline text-[#1C1E26]",
  dark: "btn-pill-primary text-white",
  ghost:
    "bg-transparent text-[#475569] hover:text-[#1C1E26] hover:bg-black/[0.05] border border-transparent",
  danger:
    "bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200",
};

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: "w-10 h-10 sm:w-9 sm:h-9 text-[15px]",
  md: "w-10 h-10 text-[18px]",
  lg: "w-11 h-11 text-[20px]",
};

export function IconButton({
  variant = "soft",
  size = "md",
  className,
  children,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={twMerge(
        clsx(
          "inline-flex items-center justify-center rounded-full shrink-0 cursor-pointer select-none",
          "transition-[background-color,border-color,box-shadow,transform,color] duration-150 ease-out",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1E26]",
          "disabled:opacity-50 disabled:pointer-events-none",
          "active:not-disabled:scale-[0.96]",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )
      )}
      {...props}
    >
      {children}
    </button>
  );
}
