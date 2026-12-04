"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { AuthGuard } from "@/components/app/AuthGuard";
import { AppSidebar } from "@/components/app/AppSidebar";
import { MenuIcon, XIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isMobileSidebarOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileSidebarOpen]);

  return (
    <AuthGuard>
      <a
        href="#app-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#0F2042] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <div className="min-h-screen bg-[#FAF7F2] text-[#161B26] flex overflow-x-hidden font-sans">
        {/* Desktop Fixed Left Sidebar */}
        <div className="no-print hidden lg:block fixed inset-y-0 left-0 w-64 z-30">
          <AppSidebar />
        </div>

        {/* Mobile / Tablet Slide-Over Sidebar Drawer */}
        <AnimatePresence>
          {isMobileSidebarOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Navigation sidebar"
              className="lg:hidden fixed inset-0 z-50 flex"
            >
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
                exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeOut" } }}
                className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-xs"
                onClick={() => setIsMobileSidebarOpen(false)}
              />

              {/* Drawer */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0, transition: { type: "spring", duration: 0.45, bounce: 0 } }}
                exit={{ x: "-100%", transition: { duration: 0.2, ease: "easeOut" } }}
                className="relative z-10 w-64 max-w-[82vw] h-full shadow-2xl overscroll-contain"
              >
                <AppSidebar onCloseMobile={() => setIsMobileSidebarOpen(false)} />
                <IconButton
                  variant="ghost"
                  size="md"
                  onClick={() => setIsMobileSidebarOpen(false)}
                  aria-label="Close navigation sidebar"
                  className="absolute top-3.5 right-3.5"
                >
                  <XIcon />
                </IconButton>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 lg:pl-64 print:pl-0">
          {/* Mobile / Tablet Top Bar */}
          <header className="no-print lg:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-2.5 bg-white/90 border-b border-black/8 backdrop-blur-md">
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2042]"
            >
              <div className="relative w-7 h-7">
                <Image
                  src="/images/logo.png"
                  alt="IBS Studio"
                  fill
                  className="object-contain"
                />
              </div>
              <span className="font-extrabold text-[#0F2042] text-sm tracking-tight">
                IBS <span className="text-[#855E1B]">Studio</span>
              </span>
            </Link>

            <IconButton
              variant="soft"
              size="lg"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-expanded={isMobileSidebarOpen}
              aria-label="Open navigation sidebar"
            >
              <MenuIcon />
            </IconButton>
          </header>

          {/* Page Content Body */}
          <main id="app-main-content" className="flex-1 w-full p-4 sm:p-6 lg:p-8 print:p-0">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
