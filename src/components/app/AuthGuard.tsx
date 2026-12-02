"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Sparkles, ArrowRight, Home, Lock, LogIn } from "lucide-react";
import { AuthModal } from "@/components/auth/AuthModal";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, loginWithDemo } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center p-4">
        <div className="relative w-14 h-14 mb-4">
          <Image
            src="/images/logo.png"
            alt="IBS Studio"
            fill
            className="object-contain"
          />
        </div>
        <div className="w-6 h-6 border-2 border-[#9E7324] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-[#475569] mt-3 font-medium tracking-wide">
          Loading Inductive Workspace...
        </span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] relative overflow-hidden flex items-center justify-center p-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[480px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(197,160,89,0.14),transparent)]"
        />

        <div className="max-w-md w-full relative z-10 surface-elevated bg-white border border-black/10 rounded-3xl p-6 sm:p-8 text-center">
          <div className="relative w-14 h-14 mx-auto mb-4">
            <Image
              src="/images/logo.png"
              alt="IBS Studio"
              fill
              className="object-contain"
            />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/40 text-xs font-semibold text-[#855E1B] mb-3">
            <Lock className="w-3.5 h-3.5 text-[#9E7324]" />
            <span>Protected Study Portal</span>
          </div>

          <h2 className="text-2xl font-bold text-[#0F2042] mb-2">
            Sign In to Access Studio
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mb-6">
            Access your personal exegetical notebook, original Greek/Hebrew Strong&apos;s lexicons, and the 5-stage inductive study flow.
          </p>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => loginWithDemo("Berean Student", "student@ibs-studio.org")}
              className="w-full min-h-[44px] py-3 ps-5 pe-4 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white font-semibold text-sm shadow-sm active:scale-[0.96] transition-[background-color,transform] duration-150 ease-out cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#F3E5AB]" />
              <span>Continue with Instant Demo Account</span>
              <ArrowRight className="w-4 h-4 text-[#F3E5AB]" />
            </button>

            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#161B26] border border-black/12 font-semibold text-xs active:scale-[0.96] transition-[background-color,transform] duration-150 ease-out cursor-pointer flex items-center justify-center gap-2"
            >
              <LogIn className="w-3.5 h-3.5 text-[#855E1B]" />
              <span>Sign In with Email / Google</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F2042] pt-2 transition-colors duration-150"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Return to Landing Page</span>
            </Link>
          </div>
        </div>

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          initialMode="signin"
        />
      </div>
    );
  }

  return <>{children}</>;
}
