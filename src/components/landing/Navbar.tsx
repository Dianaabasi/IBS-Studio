"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { LogIn, UserPlus, LogOut, Menu, X, User as UserIcon, BookOpen, Sparkles } from "lucide-react";
import { AuthModal } from "@/components/auth/AuthModal";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "register">("signin");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  const openAuth = (mode: "signin" | "register") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
    setIsMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    try {
      await logout();
      setIsMobileMenuOpen(false);
    } catch (err) {
      console.error("Sign out error", err);
    }
  };

  const navLinks = [
    { href: "#method", label: "The Method" },
    { href: "#demo", label: "Interactive Sandbox", badge: true },
    { href: "#spacepets", label: "SPACEPETS" },
    { href: "#genres", label: "Classification" },
    { href: "#how-it-works", label: "How It Works" },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full px-3 sm:px-8 py-2.5 sm:py-3 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between rounded-2xl px-3.5 sm:px-6 py-2 sm:py-2.5 glass-panel bg-[#0F2042]/80 backdrop-blur-md border border-[#C5A059]/25 shadow-xl">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
            <div className="relative w-8 h-8 sm:w-10 sm:h-10 shrink-0">
              <Image
                src="/images/logo.png"
                alt="IBS Studio Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div>
              <span className="font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-[#F3E5AB] transition-colors block leading-tight">
                IBS <span className="text-[#C5A059] font-medium">STUDIO</span>
              </span>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-sans leading-none hidden sm:block mt-0.5">
                Inductive Bible Study Platform
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-300">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#E5C378] transition-colors flex items-center gap-1.5"
              >
                <span>{link.label}</span>
                {link.badge && <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-pulse" />}
              </a>
            ))}
          </nav>

          {/* Actions: Desktop + Mobile Trigger */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <div className="hidden sm:flex items-center gap-2.5">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:brightness-110 text-[#0A192F] shadow-sm transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </Link>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#1A2F5A]/60 border border-[#C5A059]/30">
                  <div className="w-6 h-6 rounded-full bg-[#C5A059]/20 flex items-center justify-center text-[#F3E5AB] text-xs font-bold">
                    {user.displayName ? user.displayName.charAt(0).toUpperCase() : <UserIcon className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-xs font-medium text-[#F3E5AB] max-w-[110px] truncate">
                    {user.displayName || user.email?.split("@")[0]}
                  </span>
                </div>

                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => openAuth("signin")}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Sign In</span>
                </button>

                <button
                  onClick={() => openAuth("register")}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:from-[#D4AF37] hover:to-[#E5C378] text-[#0A192F] shadow-lg shadow-[#C5A059]/20 hover:shadow-[#C5A059]/30 transition-all cursor-pointer font-sans"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Account</span>
                </button>
              </div>
            )}

            {/* Mobile Quick Sign In Button (visible on tiny screens when not logged in) */}
            {!user && (
              <button
                onClick={() => openAuth("signin")}
                className="sm:hidden text-xs font-semibold px-2.5 py-1.5 rounded-lg text-slate-200 hover:text-white bg-white/5 border border-white/10"
              >
                Sign In
              </button>
            )}

            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-[#C5A059]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden mt-2 rounded-2xl glass-panel bg-[#0A192F]/95 border border-[#C5A059]/30 p-4 shadow-2xl backdrop-blur-xl"
            >
              {/* User Bar if logged in */}
              {user && (
                <>
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1A2F5A]">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#C5A059]/20 flex items-center justify-center text-[#F3E5AB] text-xs font-bold">
                        {user.displayName ? user.displayName.charAt(0).toUpperCase() : <UserIcon className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white truncate max-w-[160px]">
                          {user.displayName || "Bible Student"}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[160px]">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 p-1.5 rounded-lg hover:bg-white/5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  <div className="pb-3 mb-3 border-b border-[#1A2F5A]">
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] font-bold text-xs flex items-center justify-center gap-2 shadow-md"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Open Study Dashboard</span>
                    </Link>
                  </div>
                </>
              )}

              {/* Navigation Links */}
              <nav className="flex flex-col space-y-1">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-white/5 flex items-center justify-between transition-colors"
                  >
                    <span>{link.label}</span>
                    {link.badge && (
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#C5A059]/20 text-[#F3E5AB]">
                        Interactive
                      </span>
                    )}
                  </a>
                ))}
              </nav>

              {/* Mobile Auth Buttons (if not logged in) */}
              {!user && (
                <div className="pt-3 mt-3 border-t border-[#1A2F5A] grid grid-cols-2 gap-2">
                  <button
                    onClick={() => openAuth("signin")}
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Sign In</span>
                  </button>
                  <button
                    onClick={() => openAuth("register")}
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-bold text-[#0A192F] bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:from-[#D4AF37] hover:to-[#E5C378] transition-all flex items-center justify-center gap-1.5 shadow-md shadow-[#C5A059]/20"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Register</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />
    </>
  );
}
