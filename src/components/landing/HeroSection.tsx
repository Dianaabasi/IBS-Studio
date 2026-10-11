"use client";

import { motion } from "framer-motion";
import { BookOpen, Sparkles, ArrowRight, Play, CheckCircle2, Bookmark, Globe } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative pt-8 pb-16 sm:pt-16 sm:pb-24 md:pt-20 md:pb-32 overflow-hidden w-full">
      {/* Background Ambient Lights */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-[#152E5C]/60 via-[#C5A059]/10 to-transparent blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-40 right-[-10%] w-[450px] h-[450px] bg-[#1A2F5A]/40 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-60 left-[-10%] w-[400px] h-[400px] bg-[#C5A059]/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-5 sm:space-y-6">
          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.18] sm:leading-[1.15]"
          >
            Observe the Text. <br />
            <span className="gold-text-gradient">Discover the Truth.</span> <br />
            Transform Your Walk.
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed"
          >
            Move beyond passive reading into rigorous, joyful study. Built around the timeless Inductive Method—
            <span className="text-white font-medium"> Observation</span>, 
            <span className="text-white font-medium"> Interpretation</span>, and 
            <span className="text-white font-medium"> Application</span>—enriched by original Greek & Hebrew Strong&apos;s lexicon tools and the pastoral SPACEPETS framework.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2"
          >
            <a
              href="#demo"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#E5C378] text-[#0A192F] font-bold text-sm sm:text-base shadow-xl shadow-[#C5A059]/25 hover:shadow-[#C5A059]/40 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              <BookOpen className="w-5 h-5 text-[#0A192F]" />
              <span>Experience The Sandbox</span>
              <ArrowRight className="w-4 h-4 ml-0.5" />
            </a>

            <a
              href="#method"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0F2042]/80 hover:bg-[#1A2F5A] text-slate-200 border border-[#C5A059]/30 hover:border-[#C5A059]/60 font-semibold text-sm sm:text-base transition-all cursor-pointer backdrop-blur-sm"
            >
              <Play className="w-4 h-4 text-[#C5A059] fill-[#C5A059]" />
              <span>Explore The Method</span>
            </a>
          </motion.div>

          {/* Quick stats / trust chips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="pt-4 sm:pt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-400"
          >
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Original Greek & Hebrew Strong&apos;s</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>9-Point SPACEPETS Checklist</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Personal Exegetical Notebook</span>
            </div>
          </motion.div>
        </div>

        {/* Floating 3D Study Interface Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.35, ease: "easeOut" }}
          className="mt-10 sm:mt-14 max-w-5xl mx-auto"
        >
          <div className="relative rounded-2xl glass-panel bg-[#0A192F]/90 p-3.5 sm:p-6 border border-[#C5A059]/30 shadow-2xl shadow-[#050B14] overflow-hidden">
            {/* Ambient inner glow */}
            <div className="absolute top-0 right-1/4 w-96 h-48 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />

            {/* Window bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-[#1A2F5A]/60 mb-4 sm:mb-5">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-500/80" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-500/80" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500/80" />
                <span className="text-[11px] sm:text-xs text-slate-400 font-mono ml-1.5 truncate max-w-[190px] sm:max-w-none">
                  Philippians 1:3–6 • Inductive Studio
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="px-2 py-0.5 text-[9px] sm:text-[10px] uppercase font-bold rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Genre: Epistle
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] uppercase font-bold rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                  Tone: Didactic
                </span>
              </div>
            </div>

            {/* Mock Study Workspace Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Scripture Pane (Left / 7 cols) */}
              <div className="lg:col-span-7 bg-[#050B14]/80 rounded-xl p-5 border border-[#1A2F5A]/50 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-[#1A2F5A]/40">
                  <span className="font-semibold text-white">English Standard Version (ESV)</span>
                  <span className="text-[11px] text-[#C5A059]">Interactive Strong&apos;s Active</span>
                </div>

                <div className="scripture-text text-base sm:text-lg leading-relaxed text-slate-200 space-y-3">
                  <p>
                    <sup className="text-[#C5A059] text-xs font-bold mr-1">3</sup>
                    I thank my God in all my{" "}
                    <span className="border-b border-[#C5A059]/60 text-[#F3E5AB] cursor-pointer hover:bg-[#C5A059]/20 px-0.5 rounded">
                      remembrance
                    </span>{" "}
                    of you,
                  </p>
                  <p>
                    <sup className="text-[#C5A059] text-xs font-bold mr-1">4</sup>
                    always in every prayer of mine for you all making my prayer with{" "}
                    <span className="border-b-2 border-amber-400 text-amber-300 bg-amber-400/10 px-1 py-0.5 rounded font-semibold cursor-pointer">
                      joy
                    </span>
                    ,
                  </p>
                  <p>
                    <sup className="text-[#C5A059] text-xs font-bold mr-1">5</sup>
                    because of your{" "}
                    <span className="relative inline-block">
                      <span className="border-b-2 border-[#D4AF37] text-[#F3E5AB] font-semibold bg-[#C5A059]/25 px-1 py-0.5 rounded cursor-pointer ring-2 ring-[#C5A059]/40">
                        partnership
                      </span>
                    </span>{" "}
                    in the gospel from the first day until now.
                  </p>
                  <p>
                    <sup className="text-[#C5A059] text-xs font-bold mr-1">6</sup>
                    And I am sure of this, that he who began a good work in you will bring it to{" "}
                    <span className="border-b border-[#C5A059]/60 text-[#F3E5AB] cursor-pointer hover:bg-[#C5A059]/20 px-0.5 rounded">
                      completion
                    </span>{" "}
                    at the day of Jesus Christ.
                  </p>
                </div>
              </div>

              {/* Side Helper Pane (Right / 5 cols) - Strong's Lexicon Card Preview */}
              <div className="lg:col-span-5 space-y-3.5">
                {/* Active Popover Card */}
                <div className="rounded-xl glass-panel bg-[#0F2042] border border-[#C5A059]/50 p-4 shadow-xl">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-[#C5A059]/20 text-[#F3E5AB]">
                          G2842
                        </span>
                        <span className="text-sm font-serif font-bold text-white">κοινωνία</span>
                        <span className="text-xs text-slate-400 italic">(koinōnia)</span>
                      </div>
                      <p className="text-[11px] text-[#C5A059] font-medium mt-0.5">
                        Noun, Feminine • 19 occurrences in NT
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                      Key Term
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">
                    <strong className="text-white">Definition:</strong> Intimate fellowship, joint covenant partnership, sacrificial sharing in mission. Signifies having a shared financial and spiritual stake in the gospel&apos;s advance.
                  </p>
                </div>

                {/* SPACEPETS Quick Preview */}
                <div className="rounded-xl bg-[#050B14]/60 border border-[#1A2F5A] p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <Bookmark className="w-3.5 h-3.5 text-[#C5A059]" />
                      SPACEPETS Application
                    </span>
                    <span className="text-[11px] text-[#E5C378]">Letter P • Promise</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-normal italic">
                    &ldquo;He who began a good work in you will carry it on to completion. God finishes what He begins.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
