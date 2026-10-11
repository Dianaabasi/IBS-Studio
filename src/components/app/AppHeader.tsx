"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  BookOpen,
  LayoutDashboard,
  BookmarkCheck,
  LogOut,
  Sparkles,
  ChevronRight,
  Home,
  User as UserIcon,
} from "lucide-react";

interface AppHeaderProps {
  currentBookName?: string;
  currentChapter?: number;
}

export function AppHeader({ currentBookName, currentChapter }: AppHeaderProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/books/philippians", label: "Book Library", icon: BookOpen },
    { href: "/notebook", label: "My Studies", icon: BookmarkCheck },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#050B14]/90 backdrop-blur-xl border-b border-[#1A2F5A]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo & Breadcrumb */}
        <div className="flex items-center gap-3 sm:gap-6 min-w-0">
          <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 group-hover:scale-105 transition-transform">
              <Image
                src="/images/logo.png"
                alt="IBS Studio"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-white text-base tracking-tight leading-none block">
                IBS <span className="gold-text-gradient">Studio</span>
              </span>
              <span className="text-[10px] text-slate-400 font-sans leading-none block mt-0.5">
                Inductive Study Workspace
              </span>
            </div>
          </Link>

          {/* Active Context Breadcrumb */}
          {currentBookName && (
            <div className="flex items-center gap-1.5 text-xs text-slate-400 truncate pl-2 border-l border-[#1A2F5A]">
              <Link href="/books/philippians" className="hover:text-[#F3E5AB] transition-colors truncate">
                {currentBookName}
              </Link>
              {currentChapter && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  <span className="text-[#F3E5AB] font-semibold shrink-0">Chapter {currentChapter}</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-1 bg-[#0A192F]/60 p-1 rounded-xl border border-[#1A2F5A]">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] shadow-sm shadow-[#C5A059]/20"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Side: Quick Action + User Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/study/philippians/1"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C5A059]/15 hover:bg-[#C5A059]/25 text-[#F3E5AB] border border-[#C5A059]/30 text-xs font-semibold transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Open Studio</span>
          </Link>

          {/* User Status Chip */}
          <div className="flex items-center gap-2 pl-2 border-l border-[#1A2F5A]">
            <div className="flex items-center gap-2 py-1 px-2.5 rounded-xl bg-[#0A192F] border border-[#1A2F5A]">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#C5A059] to-[#D4AF37] text-[#0A192F] font-black text-xs flex items-center justify-center">
                {user?.displayName ? user.displayName.charAt(0).toUpperCase() : <UserIcon className="w-3 h-3 text-[#0A192F]" />}
              </div>
              <div className="hidden xl:block text-left">
                <span className="text-xs font-medium text-white block max-w-[100px] truncate leading-tight">
                  {user?.displayName || user?.email?.split("@")[0] || "Scholar"}
                </span>
                <span className="text-[9px] text-[#C5A059] block leading-none">
                  {user?.isDemo ? "Demo Mode" : "Verified"}
                </span>
              </div>
            </div>

            <button
              onClick={() => logout()}
              title="Sign Out"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Secondary Nav */}
      <div className="md:hidden flex items-center justify-around py-2 px-3 border-t border-[#1A2F5A]/60 bg-[#0A192F]/80 text-xs">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg ${
                isActive ? "text-[#F3E5AB] font-bold bg-[#C5A059]/15" : "text-slate-400"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
