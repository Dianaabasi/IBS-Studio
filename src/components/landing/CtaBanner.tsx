"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { BookOpen, Sparkles, ArrowRight, UserPlus } from "lucide-react";
import { AuthModal } from "@/components/auth/AuthModal";

export function CtaBanner() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <>
      <section className="py-12 sm:py-20 md:py-24 relative overflow-hidden w-full">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="liquid-glass relative rounded-3xl overflow-hidden p-6 sm:p-12 md:p-14 text-center bg-gradient-to-b from-[#0F2042]/80 via-[#0A192F]/85 to-[#050B14]/90 shadow-2xl backdrop-blur-md"
          >
            {/* Ambient luminous glow inside banner */}
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#C5A059]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-5 sm:space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 hover:scale-105 transition-transform">
                  <Image
                    src="/images/logo.png"
                    alt="IBS Studio Logo"
                    fill
                    className="object-contain"
                  />
                </div>

                <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 text-[11px] sm:text-xs font-semibold text-[#F3E5AB]">
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Begin Your Study Journey</span>
                </div>
              </div>

              <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
                Begin Inductive Bible Study <br />
                <span className="gold-text-gradient">Today</span>
              </h2>

              <p className="text-xs sm:text-sm md:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
                Observe Scripture accurately, interpret authorial intent faithfully, and apply God&apos;s Truth transformatively with our complete inductive toolkit.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <a
                  href="#demo"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#E5C378] text-[#0A192F] font-bold text-base shadow-xl shadow-[#C5A059]/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <BookOpen className="w-5 h-5 text-[#0A192F]" />
                  <span>Try The Interactive Demo</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </a>

                <button
                  type="button"
                  onClick={() => setIsAuthOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#1A2F5A]/80 hover:bg-[#1A2F5A] text-white border border-[#C5A059]/30 font-semibold text-base transition-all cursor-pointer shadow-lg hover:shadow-xl hover:border-[#C5A059]/60"
                >
                  <UserPlus className="w-4 h-4 text-[#C5A059]" />
                  <span>Create Free Account</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Auth Modal Triggered from CTA Banner */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode="register"
      />
    </>
  );
}
