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
      <div className="min-h-screen bg-[#050B14] flex flex-col items-center justify-center p-4">
        <div className="relative w-16 h-16 animate-pulse mb-4">
          <Image
            src="/images/logo.png"
            alt="IBS Studio"
            fill
            className="object-contain"
          />
        </div>
        <div className="w-6 h-6 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-slate-400 mt-3 font-medium tracking-wide">
          Loading Inductive Workspace...
        </span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#050B14] relative overflow-hidden flex items-center justify-center p-4">
        {/* Ambient background glow */}
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-[#1A2F5A]/40 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full relative z-10 glass-panel bg-[#0A192F]/90 border border-[#C5A059]/30 rounded-3xl p-6 sm:p-8 text-center shadow-2xl">
          <div className="relative w-14 h-14 mx-auto mb-4">
            <Image
              src="/images/logo.png"
              alt="IBS Studio"
              fill
              className="object-contain"
            />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-xs font-semibold text-[#E5C378] mb-3">
            <Lock className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Protected Study Portal</span>
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">
            Sign In to Access Studio
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
            Access your personal exegetical notebook, original Greek/Hebrew Strong&apos;s lexicons, and the 5-stage inductive study flow.
          </p>

          <div className="space-y-3">
            <button
              onClick={() => loginWithDemo("Berean Student", "student@ibs-studio.org")}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#E5C378] text-[#0A192F] font-bold text-sm shadow-xl shadow-[#C5A059]/25 hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#0A192F]" />
              <span>Continue with Instant Demo Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full py-3 px-4 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white border border-[#1A2F5A] hover:border-[#C5A059]/40 font-semibold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <LogIn className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Sign In with Email / Google</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white pt-2 transition-colors"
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
