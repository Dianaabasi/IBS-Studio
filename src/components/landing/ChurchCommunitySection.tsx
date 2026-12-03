"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChurchIcon, UsersIcon, ShieldCheckIcon, KeyIcon, MessageSquareIcon } from "@/components/ui/icons";

export function ChurchCommunitySection() {
  const [testCode, setTestCode] = useState("");
  const [result, setResult] = useState<string | null>(null);

  const handleTest = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = testCode.trim().toUpperCase();
    if (clean === "GRACE2026" || clean === "IBS2026") {
      setResult("Grace Fellowship Church — Small Group: West Campus Men's Study");
    } else {
      setResult("Code not recognized. Enter GRACE2026 for a working demonstration.");
    }
  };

  return (
    <section id="community" className="py-20 sm:py-28 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-6xl mx-auto">
          {/* Left Column: Church Benefits */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-xs font-semibold text-[#E5C378]">
              <ChurchIcon className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Built for Your Church Body</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
              One Study Platform. <br />
              <span className="gold-text-gradient">United in God&apos;s Word.</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Designed from Day 1 for church communities. Protect small group intimacy with invite-code gating, align members around shared sermon series reading plans, and empower small group leaders with discussion synthesis tools.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] shrink-0 mt-0.5">
                  <KeyIcon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Private Church & Group Invite Codes</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Gated access ensures your congregation&apos;s discussions, notes, and prayer requests remain completely private.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] shrink-0 mt-0.5">
                  <UsersIcon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Sermon-Aligned Shared Reading Plans</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Church staff can publish custom reading plans tied directly to the preaching calendar, synchronizing Sunday sermons with weekly personal devotions.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] shrink-0 mt-0.5">
                  <MessageSquareIcon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Leader Discussion Prep Tools</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Leaders see aggregated member engagement, common questions, and shared SPACEPETS applications to formulate impactful small group discussion questions.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Invite Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl glass-panel bg-[#0F2042] border border-[#C5A059]/40 p-6 sm:p-8 shadow-2xl relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#C5A059]/10 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059]">
                  <ShieldCheckIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Test Invite Code Gating</h3>
                  <p className="text-xs text-slate-400">Experience how members join their church cohort</p>
                </div>
              </div>

              <form onSubmit={handleTest} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Enter Demonstration Code:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={testCode}
                      onChange={(e) => {
                        setTestCode(e.target.value);
                        setResult(null);
                      }}
                      placeholder="e.g. GRACE2026"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#050B14] border border-[#1A2F5A] focus:border-[#C5A059] focus:outline-none text-white text-sm font-mono uppercase tracking-wider placeholder:text-slate-600 transition-colors"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-full bg-[#C5A059] hover:bg-[#D4AF37] text-[#0A192F] font-bold text-xs shadow-md transition-all cursor-pointer"
                    >
                      Verify
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Try typing demo code: <span className="text-[#E5C378] font-mono font-bold">GRACE2026</span>
                  </p>
                </div>

                {result && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-3.5 rounded-xl text-xs border ${
                      result.includes("Grace Fellowship")
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                        : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                    }`}
                  >
                    {result}
                  </motion.div>
                )}
              </form>

              {/* Sample Shared Reflection Feed */}
              <div className="mt-6 pt-5 border-t border-[#1A2F5A] space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Live Small Group Activity Preview:
                </span>
                <div className="p-3 rounded-xl bg-[#050B14]/60 border border-[#1A2F5A] space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-200">Sarah Jenkins (Group Member)</span>
                    <span className="text-[#C5A059]">Phil 1:6</span>
                  </div>
                  <p className="text-xs text-slate-300 italic">
                    &ldquo;Shared letter P from today&apos;s study: Resting in the fact that God will complete the sanctifying work in my family.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
