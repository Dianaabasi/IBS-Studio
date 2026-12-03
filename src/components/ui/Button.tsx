"use client";

import React from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export type ButtonVariant =
  | "primary"
  | "framed"
  | "outline"
  | "soft"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  hasTrailingIcon?: boolean;
  className?: string;
  children: React.ReactNode;
}

type AsButton = BaseButtonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseButtonProps> & {
    href?: undefined;
  };

type AsLink = BaseButtonProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseButtonProps> & {
    href: string;
  };

export type ButtonProps = AsButton | AsLink;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "btn-pill-primary",
  framed: "btn-pill-framed",
  outline: "btn-pill-outline",
  soft: "btn-pill-soft",
  ghost:
    "bg-transparent text-[#1C1E26] hover:bg-black/[0.04] border border-transparent",
  danger:
    "bg-rose-600 hover:bg-rose-700 text-white border border-transparent shadow-xs",
};

const SIZE_CLASSES: Record<ButtonSize, { base: string; trailing: string }> = {
  sm: {
    base: "min-h-[36px] px-4 py-1.5 text-xs gap-1.5",
    trailing: "min-h-[36px] ps-4 pe-3.5 py-1.5 text-xs gap-1.5",
  },
  md: {
    base: "min-h-[44px] px-6 py-2.5 text-sm gap-2",
    trailing: "min-h-[44px] ps-6 pe-5 py-2.5 text-sm gap-2",
  },
  lg: {
    base: "min-h-[48px] px-7 py-3 text-sm sm:text-base gap-2",
    trailing: "min-h-[48px] ps-7 pe-6 py-3 text-sm sm:text-base gap-2",
  },
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  hasTrailingIcon = false,
  className,
  children,
  ...rest
}: ButtonProps) {
  const sizeStyles = hasTrailingIcon
    ? SIZE_CLASSES[size].trailing
    : SIZE_CLASSES[size].base;

  const classes = twMerge(
    clsx(
      "inline-flex items-center justify-center rounded-full font-medium tracking-[-0.01em] whitespace-nowrap select-none cursor-pointer",
      "transition-[background-color,border-color,box-shadow,transform,color] duration-150 ease-out",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1E26]",
      "disabled:opacity-50 disabled:pointer-events-none",
      "active:not-disabled:scale-[0.96]",
      VARIANT_CLASSES[variant],
      sizeStyles,
      fullWidth && "w-full",
      className
    )
  );

  if ("href" in rest && rest.href !== undefined) {
    const { href, ...linkProps } = rest;
    if (href.startsWith("#") || href.startsWith("http")) {
      return (
        <a href={href} className={classes} {...linkProps}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...linkProps}>
        {children}
      </Link>
    );
  }

  const buttonProps = rest as Omit<AsButton, keyof BaseButtonProps>;
  return (
    <button
      type={buttonProps.type || "button"}
      className={classes}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
