"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogIn,
  UserPlus,
  LogOut,
  Menu,
  X,
  User as UserIcon,
  Sparkles,
  ChevronDown,
  Bookmark,
  Library,
  Compass,
  HelpCircle,
} from "lucide-react";
import { AuthModal } from "@/components/auth/AuthModal";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "register">("signin");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isGetStartedOpen, setIsGetStartedOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const getStartedRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const getStartedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { user, logout } = useAuth();

  const openAuth = (mode: "signin" | "register") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
    setIsMobileMenuOpen(false);
    setIsExploreOpen(false);
    setIsGetStartedOpen(false);
  };

  const handleSignOut = async () => {
    try {
      await logout();
      setIsMobileMenuOpen(false);
    } catch (err) {
      console.error("Sign out error", err);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsExploreOpen(false);
        setIsGetStartedOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsExploreOpen(false);
      }
      if (getStartedRef.current && !getStartedRef.current.contains(e.target as Node)) {
        setIsGetStartedOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
      if (getStartedTimeoutRef.current) clearTimeout(getStartedTimeoutRef.current);
    };
  }, []);

  const openDropdown = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsExploreOpen(true);
  };

  const scheduleCloseDropdown = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setIsExploreOpen(false);
    }, 120);
  };

  const openGetStarted = () => {
    if (getStartedTimeoutRef.current) {
      clearTimeout(getStartedTimeoutRef.current);
      getStartedTimeoutRef.current = null;
    }
    setIsGetStartedOpen(true);
  };

  const scheduleCloseGetStarted = () => {
    if (getStartedTimeoutRef.current) clearTimeout(getStartedTimeoutRef.current);
    getStartedTimeoutRef.current = setTimeout(() => {
      setIsGetStartedOpen(false);
    }, 120);
  };

  const exploreItems = [
    {
      href: "#spacepets",
      label: "SPACEPETS Checklist",
      description: "9-point discipleship & application lens",
      icon: Bookmark,
    },
    {
      href: "#genres",
      label: "Genre Classification",
      description: "Read Scripture by literary form & tone",
      icon: Library,
    },
    {
      href: "#how-it-works",
      label: "How It Works",
      description: "From observation to personal notebook",
      icon: Compass,
    },
    {
      href: "#faq",
      label: "Common Questions",
      description: "Method, Strong's tools & study paths",
      icon: HelpCircle,
    },
  ];

  const allMobileLinks = [
    { href: "#method", label: "The Method", badge: false },
    { href: "#demo", label: "Interactive Sandbox", badge: true },
    { href: "#spacepets", label: "SPACEPETS Checklist", badge: false },
    { href: "#genres", label: "Genre Classification", badge: false },
    { href: "#how-it-works", label: "How It Works", badge: false },
    { href: "#faq", label: "FAQ", badge: false },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#0F2042] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 w-full px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 rounded-2xl px-4 sm:px-6 py-2.5 glass-nav-light">
          {/* Logo & Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 group shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2042]"
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 shrink-0">
              <Image
                src="/images/logo.png"
                alt="IBS Studio Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div>
              <span className="font-bold text-base sm:text-lg tracking-tight text-[#0F2042] group-hover:text-[#855E1B] transition-colors duration-150 block leading-tight">
                IBS <span className="text-[#855E1B] font-semibold">STUDIO</span>
              </span>
              <p className="text-[11px] text-[#475569] font-sans leading-none hidden xl:block mt-0.5">
                Inductive Bible Study Platform
              </p>
            </div>
          </Link>

          {/* Desktop Navigation: 3 Clean Items (3rd is Hover/Click Dropdown) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#475569]"
          >
            <a
              href="#method"
              className="hover:text-[#0F2042] transition-colors duration-150 rounded-md py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2042]"
            >
              The Method
            </a>

            <a
              href="#demo"
              className="hover:text-[#0F2042] transition-colors duration-150 flex items-center gap-1.5 rounded-md py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2042]"
            >
              <span>Interactive Sandbox</span>
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#9E7324]" />
            </a>

            {/* Hover + Click Accessible Dropdown */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={openDropdown}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                aria-expanded={isExploreOpen}
                aria-haspopup="true"
                onClick={() => setIsExploreOpen((prev) => !prev)}
                className="hover:text-[#0F2042] transition-colors duration-150 flex items-center gap-1 rounded-md py-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2042]"
              >
                <span>Explore</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`w-4 h-4 text-[#855E1B] transition-transform duration-150 ease-out ${
                    isExploreOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {isExploreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: { duration: 0.25, ease: "easeOut" },
                    }}
                    exit={{
                      opacity: 0,
                      y: 4,
                      scale: 0.97,
                      transition: { duration: 0.15, ease: "easeOut" },
                    }}
                    style={{ transformOrigin: "top center" }}
                    className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 w-72 z-50"
                  >
                    <div className="rounded-2xl surface-elevated bg-white border border-black/10 p-2 space-y-1">
                      {exploreItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <a
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsExploreOpen(false)}
                            className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF7F2] transition-colors duration-150 group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/35 flex items-center justify-center text-[#855E1B] shrink-0 mt-0.5">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="text-xs font-semibold text-[#0F2042] group-hover:text-[#855E1B] transition-colors block">
                                {item.label}
                              </span>
                              <span className="text-[11px] text-[#475569] leading-snug block mt-0.5">
                                {item.description}
                              </span>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Actions: Desktop + Mobile/Tablet Trigger */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {user ? (
              <div className="hidden sm:flex items-center gap-2.5">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-2.5 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white shadow-sm transition-[background-color,transform] duration-150 ease-out active:scale-[0.96]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F3E5AB]" />
                  <span>Dashboard</span>
                </Link>

                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F3EFE6] border border-black/8">
                  <div className="w-6 h-6 rounded-full bg-[#0F2042] flex items-center justify-center text-[#F3E5AB] text-xs font-bold">
                    {user.displayName ? user.displayName.charAt(0).toUpperCase() : <UserIcon className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-xs font-medium text-[#161B26] max-w-[110px] truncate">
                    {user.displayName || user.email?.split("@")[0]}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2.5 rounded-xl bg-white hover:bg-[#F3EFE6] text-[#475569] hover:text-[#161B26] border border-black/10 transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div
                ref={getStartedRef}
                className="relative hidden sm:block"
                onMouseEnter={openGetStarted}
                onMouseLeave={scheduleCloseGetStarted}
              >
                <button
                  type="button"
                  aria-expanded={isGetStartedOpen}
                  aria-haspopup="true"
                  onClick={() => setIsGetStartedOpen((prev) => !prev)}
                  className="flex items-center gap-1.5 text-xs font-semibold ps-4 pe-3.5 py-2.5 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white shadow-sm transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
                >
                  <span>Get Started</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 text-[#F3E5AB] transition-transform duration-150 ease-out ${
                      isGetStartedOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isGetStartedOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        transition: { duration: 0.25, ease: "easeOut" },
                      }}
                      exit={{
                        opacity: 0,
                        y: 4,
                        scale: 0.97,
                        transition: { duration: 0.15, ease: "easeOut" },
                      }}
                      style={{ transformOrigin: "top right" }}
                      className="absolute right-0 top-full pt-2 w-52 z-50"
                    >
                      <div className="rounded-2xl surface-elevated bg-white border border-black/10 p-1.5 space-y-1">
                        <button
                          type="button"
                          onClick={() => openAuth("signin")}
                          className="w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#161B26] hover:bg-[#FAF7F2] transition-colors duration-150 cursor-pointer text-left"
                        >
                          <LogIn className="w-4 h-4 text-[#855E1B]" />
                          <span>Sign In</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openAuth("register")}
                          className="w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0F2042] bg-[#FAF5E4] hover:bg-[#F3E5AB]/60 transition-colors duration-150 cursor-pointer text-left"
                        >
                          <UserPlus className="w-4 h-4 text-[#855E1B]" />
                          <span>Create Account</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Mobile / Tablet Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav"
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="lg:hidden min-w-[40px] min-h-[40px] p-2 rounded-xl text-[#161B26] bg-[#F3EFE6] hover:bg-[#EAE3D5] border border-black/8 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer flex items-center justify-center"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-[#855E1B]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              id="mobile-nav"
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.25, ease: "easeOut" } }}
              exit={{ opacity: 0, y: -8, scale: 0.97, transition: { duration: 0.15, ease: "easeOut" } }}
              style={{ transformOrigin: "top right" }}
              className="lg:hidden mt-2 max-w-7xl mx-auto rounded-2xl bg-white/95 border border-black/10 p-4 shadow-xl backdrop-blur-xl overscroll-contain max-h-[80vh] overflow-y-auto"
            >
              {user && (
                <>
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-black/8">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#0F2042] flex items-center justify-center text-[#F3E5AB] text-xs font-bold">
                        {user.displayName ? user.displayName.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#161B26] truncate max-w-[180px]">
                          {user.displayName || "Bible Student"}
                        </p>
                        <p className="text-[11px] text-[#475569] truncate max-w-[180px]">{user.email}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="min-h-[44px] text-xs text-rose-700 hover:text-rose-800 flex items-center gap-1 px-2.5 rounded-lg hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  <div className="pb-3 mb-3 border-b border-black/8">
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-[#0F2042] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#F3E5AB]" />
                      <span>Open Study Dashboard</span>
                    </Link>
                  </div>
                </>
              )}

              <nav aria-label="Mobile navigation" className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {allMobileLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#161B26] hover:bg-[#FAF7F2] flex items-center justify-between transition-colors duration-150"
                  >
                    <span>{link.label}</span>
                    {link.badge && (
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35">
                        Interactive
                      </span>
                    )}
                  </a>
                ))}
              </nav>

              {!user && (
                <div className="pt-3 mt-3 border-t border-black/8 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => openAuth("signin")}
                    className="w-full min-h-[44px] py-2.5 px-3 rounded-xl text-xs font-semibold text-[#161B26] bg-[#F3EFE6] hover:bg-[#EAE3D5] border border-black/8 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#855E1B]" />
                    <span>Sign In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuth("register")}
                    className="w-full min-h-[44px] py-2.5 px-3 rounded-xl text-xs font-bold text-white bg-[#0F2042] hover:bg-[#1A2F5A] transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-[#F3E5AB]" />
                    <span>Register</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />
    </>
  );
}
