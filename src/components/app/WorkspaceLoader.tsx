"use client";

import Image from "next/image";
import { motion } from "framer-motion";

interface WorkspaceLoaderProps {
  title?: string;
  subtitle?: string;
}

export function WorkspaceLoader({
  title = "Entering IBS Studio",
  subtitle = "Preparing your Study Dashboard...",
}: WorkspaceLoaderProps) {
  return (
    <div className="min-h-screen w-full bg-[#FAF7F2] text-[#161B26] flex flex-col items-center justify-center p-6 font-sans relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[480px] bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(197,160,89,0.16),transparent)]"
      />

      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center text-center max-w-xs w-full"
      >
        {/* Emblem with smooth orbital spinner */}
        <div className="relative w-20 h-20 flex items-center justify-center mb-6">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-[#C5A059]/25"
          />
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#0F2042] border-r-[#C5A059]"
          />
          <div className="relative w-11 h-11 rounded-2xl bg-white shadow-xs border border-black/8 p-2">
            <Image
              src="/images/logo.png"
              alt="IBS Studio"
              fill
              priority
              className="object-contain p-1.5"
            />
          </div>
        </div>

        <h1 className="text-lg font-bold text-[#0F2042] tracking-tight">
          {title}
        </h1>
        <p className="text-xs text-[#475569] mt-1.5 font-medium">
          {subtitle}
        </p>

        {/* Smooth indeterminate progress bar */}
        <div className="w-48 h-1.5 bg-[#EAE3D5] rounded-full overflow-hidden mt-6">
          <motion.div
            aria-hidden="true"
            initial={{ x: "-100%" }}
            animate={{ x: "200%" }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
            className="w-1/2 h-full rounded-full bg-gradient-to-r from-[#0F2042] via-[#9E7324] to-[#C5A059]"
          />
        </div>
      </motion.div>
    </div>
  );
}
