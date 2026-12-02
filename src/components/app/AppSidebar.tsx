"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from "@/context/LanguageContext";
import {
  LayoutDashboard,
  BookOpen,
  Sparkles,
  BookmarkCheck,
  Heart,
  User as UserIcon,
  Globe,
  LogOut,
  ChevronUp,
  ChevronDown,
  X,
  Check,
  AlertTriangle,
} from "lucide-react";

interface AppSidebarProps {
  onCloseMobile?: () => void;
}

export function AppSidebar({ onCloseMobile }: AppSidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { language, setLanguage, t, currentOption } = useLanguage();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [tempLanguage, setTempLanguage] = useState<LanguageCode>(language);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (!isLanguageModalOpen && !isLogoutModalOpen && !isProfileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsLanguageModalOpen(false);
        setIsLogoutModalOpen(false);
        setIsProfileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLanguageModalOpen, isLogoutModalOpen, isProfileOpen]);

  const menuItems = [
    {
      label: t("nav.dashboard", "Dashboard"),
      href: "/dashboard",
      icon: LayoutDashboard,
      isActive: pathname === "/dashboard",
    },
    {
      label: t("nav.bible", "Bible"),
      href: "/bible",
      icon: BookOpen,
      isActive: pathname.startsWith("/bible") || pathname.startsWith("/books"),
    },
    {
      label: t("nav.studyStudio", "Study Studio"),
      href: "/study/philippians/1",
      icon: Sparkles,
      isActive: pathname.startsWith("/study"),
    },
    {
      label: t("nav.myStudies", "My Studies"),
      href: "/notebook",
      icon: BookmarkCheck,
      isActive: pathname.startsWith("/notebook"),
    },
  ];

  const displayName = user?.displayName || "Berean Student";
  const email = user?.email || "student@ibs-studio.org";
  const initial = displayName.charAt(0).toUpperCase() || "B";

  const handleLinkClick = () => {
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const handleConfirmLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      setIsLogoutModalOpen(false);
    } catch (err) {
      console.error("Logout error:", err);
      setIsLoggingOut(false);
    }
  };

  const openLanguageModal = () => {
    setTempLanguage(language);
    setIsLanguageModalOpen(true);
  };

  const handleApplyLanguage = () => {
    setLanguage(tempLanguage);
    setIsLanguageModalOpen(false);
  };

  return (
    <>
      <aside className="w-64 h-full flex flex-col justify-between bg-[#F3EFE6] border-r border-black/8 p-4 text-[#161B26] select-none overflow-y-auto overscroll-contain">
        {/* Top: Logo & Main Navigation */}
        <div className="space-y-6">
          <Link
            href="/dashboard"
            onClick={handleLinkClick}
            className="flex items-center gap-3 px-2 py-1.5 group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2042]"
          >
            <div className="relative w-8 h-8 shrink-0">
              <Image
                src="/images/logo.png"
                alt="IBS Studio"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="flex items-center">
              <span className="font-extrabold text-[#0F2042] group-hover:text-[#855E1B] transition-colors duration-150 text-base tracking-tight leading-none">
                IBS <span className="text-[#855E1B]">Studio</span>
              </span>
            </div>
          </Link>

          {/* Menu Items */}
          <nav aria-label="Workspace navigation" className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick}
                  aria-current={item.isActive ? "page" : undefined}
                  className={`min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-[color,background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer ${
                    item.isActive
                      ? "bg-[#0F2042] text-white shadow-sm"
                      : "text-[#475569] hover:text-[#0F2042] hover:bg-white/75"
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`w-4 h-4 transition-colors duration-150 ${
                      item.isActive ? "text-[#F3E5AB]" : "text-[#64748B]"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Donate & User Menu */}
        <div className="space-y-3 pt-4 border-t border-black/8">
          <Link
            href="/donate"
            onClick={handleLinkClick}
            aria-current={pathname === "/donate" ? "page" : undefined}
            className={`min-h-[44px] w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer ${
              pathname === "/donate"
                ? "bg-[#0F2042] text-white shadow-sm"
                : "text-[#475569] hover:text-[#0F2042] hover:bg-white/75"
            }`}
          >
            <Heart
              aria-hidden="true"
              className={`w-4 h-4 ${pathname === "/donate" ? "text-rose-300" : "text-rose-600"}`}
            />
            <span>{t("nav.donate", "Donate")}</span>
          </Link>

          {/* User Card Container with Expandable Menu */}
          <div className="rounded-2xl bg-white border border-black/8 overflow-hidden shadow-xs">
            <button
              type="button"
              aria-expanded={isUserMenuOpen}
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="w-full min-h-[52px] flex items-center justify-between p-2.5 text-left hover:bg-[#FAF7F2] transition-colors duration-150 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0 pr-1">
                <div className="w-8 h-8 rounded-full bg-[#0F2042] text-[#F3E5AB] font-bold text-xs flex items-center justify-center shrink-0">
                  {initial}
                </div>
                <div className="min-w-0 truncate">
                  <p className="text-xs font-bold text-[#0F2042] truncate leading-tight">
                    {displayName}
                  </p>
                  <p className="text-[10px] text-[#64748B] truncate leading-tight mt-0.5">
                    {email}
                  </p>
                </div>
              </div>

              <div className="text-[#64748B] shrink-0 pl-1">
                {isUserMenuOpen ? (
                  <ChevronUp aria-hidden="true" className="w-4 h-4" />
                ) : (
                  <ChevronDown aria-hidden="true" className="w-4 h-4" />
                )}
              </div>
            </button>

            {/* Expanded Accordion Menu */}
            {isUserMenuOpen && (
              <div className="border-t border-black/8 p-1.5 space-y-1 bg-[#FAF7F2] text-xs">
                <Link
                  href="/profile"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    handleLinkClick();
                  }}
                  className={`min-h-[40px] w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors duration-150 cursor-pointer text-left ${
                    pathname === "/profile"
                      ? "bg-[#0F2042] text-white font-semibold"
                      : "text-[#161B26] hover:bg-white font-medium"
                  }`}
                >
                  <UserIcon
                    aria-hidden="true"
                    className={`w-4 h-4 ${pathname === "/profile" ? "text-[#F3E5AB]" : "text-[#64748B]"}`}
                  />
                  <span>{t("nav.myProfile", "My Profile")}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    openLanguageModal();
                  }}
                  className="min-h-[40px] w-full flex items-center justify-between px-3 py-2 rounded-xl text-[#161B26] hover:bg-white font-medium transition-colors duration-150 cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Globe aria-hidden="true" className="w-4 h-4 text-[#64748B]" />
                    <span>{t("nav.language", "Language")}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {currentOption.flag} {currentOption.nativeLabel}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    setIsLogoutModalOpen(true);
                  }}
                  className="min-h-[40px] w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-700 hover:bg-rose-50 font-semibold transition-colors duration-150 cursor-pointer text-left border-t border-black/6"
                >
                  <LogOut aria-hidden="true" className="w-4 h-4 text-rose-600" />
                  <span>{t("nav.logout", "Logout")}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* LANGUAGE SELECTION MODAL */}
      <AnimatePresence>
        {isLanguageModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="language-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
              exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeOut" } }}
              onClick={() => setIsLanguageModalOpen(false)}
              className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } }}
              exit={{ opacity: 0, scale: 0.99, y: -12, transition: { duration: 0.15, ease: "easeOut" } }}
              className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl surface-elevated bg-white border border-black/10 p-6 sm:p-8 text-[#161B26] space-y-6"
            >
              <button
                type="button"
                aria-label="Close language modal"
                onClick={() => setIsLanguageModalOpen(false)}
                className="absolute top-5 right-5 text-[#64748B] hover:text-[#0F2042] p-1.5 rounded-lg hover:bg-[#F3EFE6] transition-colors duration-150 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5E4] text-[#855E1B] flex items-center justify-center border border-[#C5A059]/35 shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="language-modal-title" className="text-xl font-bold text-[#0F2042]">
                    {t("modal.language.title", "Select Interface Language")}
                  </h3>
                  <p className="text-xs text-[#475569]">
                    {t("modal.language.subtitle", "Choose your preferred language for the entire webapp.")}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {SUPPORTED_LANGUAGES.map((opt) => {
                  const isSelected = tempLanguage === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setTempLanguage(opt.code)}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer text-left ${
                        isSelected
                          ? "bg-[#FAF5E4] border-[#C5A059] shadow-xs"
                          : "bg-[#FAF7F2] border-black/8 hover:bg-[#F3EFE6]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{opt.flag}</span>
                        <div>
                          <p className="text-sm font-bold text-[#0F2042]">{opt.nativeLabel}</p>
                          <p className="text-xs text-[#475569]">{opt.label}</p>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-[#0F2042] text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsLanguageModalOpen(false)}
                  className="flex-1 min-h-[44px] py-3 rounded-xl bg-[#F3EFE6] hover:bg-[#EAE3D5] text-xs font-semibold text-[#161B26] transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
                >
                  {t("common.close", "Cancel")}
                </button>
                <button
                  type="button"
                  onClick={handleApplyLanguage}
                  className="flex-1 min-h-[44px] py-3 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white font-semibold text-xs shadow-sm transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
                >
                  {t("modal.language.save", "Apply Language")}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* LOGOUT CONFIRMATION MODAL */}
      <AnimatePresence>
        {isLogoutModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
              exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeOut" } }}
              onClick={() => setIsLogoutModalOpen(false)}
              className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } }}
              exit={{ opacity: 0, scale: 0.99, y: -12, transition: { duration: 0.15, ease: "easeOut" } }}
              className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl surface-elevated bg-white border border-black/10 p-6 sm:p-8 text-[#161B26] space-y-5"
            >
              <button
                type="button"
                aria-label="Close sign out confirmation"
                onClick={() => setIsLogoutModalOpen(false)}
                className="absolute top-5 right-5 text-[#64748B] hover:text-[#0F2042] p-1.5 rounded-lg hover:bg-[#F3EFE6] transition-colors duration-150 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center border border-rose-200 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="logout-modal-title" className="text-xl font-bold text-[#0F2042]">
                    {t("modal.logout.title", "Sign Out of IBS Studio?")}
                  </h3>
                  <p className="text-xs text-[#475569]">Confirmation Required</p>
                </div>
              </div>

              <p className="text-xs text-[#475569] leading-relaxed bg-[#FAF7F2] p-4 rounded-xl border border-black/8">
                {t(
                  "modal.logout.desc",
                  "Are you sure you want to log out? Your inductive observation notes, highlights, and study history remain safely synced to your account."
                )}
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsLogoutModalOpen(false)}
                  disabled={isLoggingOut}
                  className="flex-1 min-h-[44px] py-3 rounded-xl bg-[#F3EFE6] hover:bg-[#EAE3D5] text-xs font-semibold text-[#161B26] transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer disabled:opacity-60"
                >
                  {t("modal.logout.cancel", "Cancel")}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLogout}
                  disabled={isLoggingOut}
                  className="flex-1 min-h-[44px] py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-sm transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isLoggingOut ? (
                    <span>Signing out...</span>
                  ) : (
                    <>
                      <LogOut className="w-4 h-4" />
                      <span>{t("modal.logout.confirm", "Yes, Sign Out")}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* USER PROFILE MODAL */}
      <AnimatePresence>
        {isProfileOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
              exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeOut" } }}
              onClick={() => setIsProfileOpen(false)}
              className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } }}
              exit={{ opacity: 0, scale: 0.99, y: -12, transition: { duration: 0.15, ease: "easeOut" } }}
              className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl surface-elevated bg-white border border-black/10 p-6 sm:p-8 text-[#161B26] space-y-5"
            >
              <button
                type="button"
                aria-label="Close profile summary"
                onClick={() => setIsProfileOpen(false)}
                className="absolute top-5 right-5 text-[#64748B] hover:text-[#0F2042] p-1.5 rounded-lg hover:bg-[#F3EFE6] transition-colors duration-150 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#0F2042] text-[#F3E5AB] font-bold text-lg flex items-center justify-center">
                  {initial}
                </div>
                <div>
                  <h3 id="profile-modal-title" className="text-xl font-bold text-[#0F2042]">{displayName}</h3>
                  <p className="text-xs text-[#475569]">{email}</p>
                </div>
              </div>

              <div className="space-y-3 text-xs bg-[#FAF7F2] p-4 rounded-xl border border-black/8">
                <div className="flex justify-between py-1 border-b border-black/8">
                  <span className="text-[#475569]">Membership</span>
                  <span className="font-bold text-[#855E1B]">IBS Studio Scholar</span>
                </div>
                <div className="flex justify-between py-1 border-b border-black/8">
                  <span className="text-[#475569]">Active Study</span>
                  <span className="font-bold text-[#0F2042]">Philippians 1</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#475569]">Interface Language</span>
                  <span className="font-bold text-emerald-800">
                    {currentOption.flag} {currentOption.nativeLabel}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#F3EFE6] hover:bg-[#EAE3D5] text-xs font-semibold text-[#161B26] transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
              >
                {t("common.close", "Close Profile")}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
