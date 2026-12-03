"use client";

import { useState } from "react";
import Image from "next/image";
import { LogInIcon, SparklesIcon, ArrowRightIcon, UserPlusIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { AuthModal } from "@/components/auth/AuthModal";

export function CtaBanner() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");

  const openAuth = (mode: "signin" | "register") => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  return (
    <>
      <section className="py-16 sm:py-20 md:py-24 relative overflow-hidden w-full">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl surface-elevated border border-[#C5A059]/35 overflow-hidden p-8 sm:p-12 md:p-14 text-center">
            {/* Subtle warm highlight inside banner */}
            <div
              aria-hidden="true"
              className="absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[260px] bg-[radial-gradient(ellipse_at_center,rgba(197,160,89,0.16),transparent_70%)] pointer-events-none"
            />

            <div className="relative z-10 max-w-3xl mx-auto space-y-5 sm:space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0">
                  <Image
                    src="/images/logo.png"
                    alt="IBS Studio Logo"
                    fill
                    className="object-contain"
                  />
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/40 text-xs font-semibold text-[#855E1B]">
                  <SparklesIcon className="w-3.5 h-3.5 text-[#9E7324]" />
                  <span>Begin Your Study Journey</span>
                </div>
              </div>

              <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#0F2042] tracking-tight leading-tight">
                Begin Inductive Bible Study <br />
                <span className="gold-text-gradient">Today</span>
              </h2>

              <p className="text-sm sm:text-base text-[#475569] max-w-xl mx-auto leading-relaxed">
                Observe Scripture accurately, interpret authorial intent faithfully, and apply God&apos;s Truth transformatively with our complete inductive toolkit.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-3">
                <Button
                  variant="framed"
                  size="lg"
                  hasTrailingIcon
                  onClick={() => openAuth("signin")}
                  className="w-full sm:w-auto"
                >
                  <LogInIcon className="w-4 h-4 text-[#F3E5AB]" />
                  <span>Sign In</span>
                  <ArrowRightIcon className="w-4 h-4 ml-0.5 text-[#F3E5AB]" />
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => openAuth("register")}
                  className="w-full sm:w-auto"
                >
                  <UserPlusIcon className="w-4 h-4 text-[#855E1B]" />
                  <span>Create Account</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode={authMode}
      />
    </>
  );
}
