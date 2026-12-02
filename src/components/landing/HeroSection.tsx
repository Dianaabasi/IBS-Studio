"use client";

import { motion } from "framer-motion";
import { BookOpen, ArrowRight, Play, CheckCircle2, Bookmark } from "lucide-react";

const entranceTransition = (delay: number) => ({
  duration: 0.3,
  delay,
  ease: "easeOut" as const,
});

export function HeroSection() {
  return (
    <section className="relative pt-10 pb-16 sm:pt-16 sm:pb-24 md:pt-20 md:pb-28 overflow-hidden w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-5 sm:space-y-6">
          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={entranceTransition(0)}
            className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#0F2042] leading-[1.15]"
          >
            Observe the Text. <br />
            <span className="gold-text-gradient">Discover the Truth.</span> <br />
            Transform Your Walk.
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={entranceTransition(0.1)}
            className="text-sm sm:text-base md:text-lg text-[#475569] max-w-2xl mx-auto leading-relaxed"
          >
            Move beyond passive reading into rigorous, joyful study. Built around the timeless Inductive Method 
            <span className="text-[#0F2042] font-semibold"> Observation</span>,
            <span className="text-[#0F2042] font-semibold"> Interpretation</span>, and
            <span className="text-[#0F2042] font-semibold"> Application</span> enriched by original Greek &amp; Hebrew Strong&apos;s lexicon tools and the pastoral SPACEPETS framework.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={entranceTransition(0.2)}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2"
          >
            <a
              href="#demo"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 ps-7 pe-6 py-3.5 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white font-semibold text-sm sm:text-base shadow-md transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#F3E5AB]" />
              <span>Experience The Sandbox</span>
              <ArrowRight className="w-4 h-4 ml-0.5 text-[#F3E5AB]" />
            </a>

            <a
              href="#method"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#F3EFE6] text-[#161B26] border border-black/12 font-semibold text-sm sm:text-base shadow-xs transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
            >
              <Play className="w-4 h-4 text-[#855E1B] fill-[#855E1B] translate-x-0.5" />
              <span>Explore The Method</span>
            </a>
          </motion.div>

          {/* Quick trust chips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={entranceTransition(0.3)}
            className="pt-4 sm:pt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#475569] font-medium"
          >
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#855E1B]" />
              <span>Original Greek &amp; Hebrew Strong&apos;s</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#855E1B]" />
              <span>9-Point SPACEPETS Checklist</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#855E1B]" />
              <span>Personal Exegetical Notebook</span>
            </div>
          </motion.div>
        </div>

        {/* Elevated Light Study Interface Preview */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.25, ease: "easeOut" }}
          className="mt-12 sm:mt-14 max-w-5xl mx-auto"
        >
          {/* Outer rounded-3xl (24px) with p-4 sm:p-6 -> inner rounded-xl (12px) */}
          <div className="relative rounded-3xl surface-elevated p-4 sm:p-6 overflow-hidden">
            {/* Window bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-black/8 mb-4 sm:mb-5">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="text-[11px] sm:text-xs text-[#475569] font-mono ml-1.5 truncate max-w-[190px] sm:max-w-none">
                  Philippians 1:3–6 • Inductive Studio
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="px-2.5 py-0.5 text-[10px] uppercase font-bold rounded-md bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35">
                  Genre: Epistle
                </span>
                <span className="hidden sm:inline-block px-2.5 py-0.5 text-[10px] uppercase font-bold rounded-md bg-sky-50 text-sky-800 border border-sky-200">
                  Tone: Didactic
                </span>
              </div>
            </div>

            {/* Study Workspace Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Scripture Pane (Left / 7 cols) */}
              <div className="lg:col-span-7 bg-[#FAF7F2] rounded-xl p-5 border border-black/8 space-y-4">
                <div className="flex items-center justify-between text-xs text-[#475569] pb-2.5 border-b border-black/8">
                  <span className="font-semibold text-[#0F2042]">English Standard Version (ESV)</span>
                  <span className="text-[11px] font-medium text-[#855E1B]">Interactive Strong&apos;s Active</span>
                </div>

                <div className="scripture-text text-base sm:text-lg leading-relaxed text-[#161B26] space-y-3">
                  <p>
                    <sup className="text-[#855E1B] font-sans text-xs font-bold mr-1">3</sup>
                    I thank my God in all my{" "}
                    <span className="border-b border-[#9E7324]/60 text-[#0F2042] font-medium bg-[#FAF5E4] px-1 rounded">
                      remembrance
                    </span>{" "}
                    of you,
                  </p>
                  <p>
                    <sup className="text-[#855E1B] font-sans text-xs font-bold mr-1">4</sup>
                    always in every prayer of mine for you all making my prayer with{" "}
                    <span className="border-b-2 border-amber-600 text-amber-900 bg-amber-100/70 px-1 py-0.5 rounded font-semibold">
                      joy
                    </span>
                    ,
                  </p>
                  <p>
                    <sup className="text-[#855E1B] font-sans text-xs font-bold mr-1">5</sup>
                    because of your{" "}
                    <span className="border-b-2 border-[#0F2042] text-white font-semibold bg-[#0F2042] px-1.5 py-0.5 rounded shadow-xs">
                      partnership
                    </span>{" "}
                    in the gospel from the first day until now.
                  </p>
                  <p>
                    <sup className="text-[#855E1B] font-sans text-xs font-bold mr-1">6</sup>
                    And I am sure of this, that he who began a good work in you will bring it to{" "}
                    <span className="border-b border-[#9E7324]/60 text-[#0F2042] font-medium bg-[#FAF5E4] px-1 rounded">
                      completion
                    </span>{" "}
                    at the day of Jesus Christ.
                  </p>
                </div>
              </div>

              {/* Side Helper Pane (Right / 5 cols) */}
              <div className="lg:col-span-5 space-y-3.5">
                <div className="rounded-xl bg-white border border-[#C5A059]/45 p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35">
                          G2842
                        </span>
                        <span className="text-sm font-serif font-bold text-[#0F2042]">κοινωνία</span>
                        <span className="text-xs text-[#475569] italic">(koinōnia)</span>
                      </div>
                      <p className="text-[11px] text-[#855E1B] font-medium mt-1">
                        Noun, Feminine • 19 occurrences in NT
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                      Key Term
                    </span>
                  </div>

                  <p className="text-xs text-[#475569] mt-2.5 leading-relaxed">
                    <strong className="text-[#161B26]">Definition:</strong> Intimate fellowship, joint covenant partnership, sacrificial sharing in mission. Signifies having a shared financial and spiritual stake in the gospel&apos;s advance.
                  </p>
                </div>

                <div className="rounded-xl bg-[#F3EFE6] border border-black/8 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F2042] flex items-center gap-1.5">
                      <Bookmark className="w-3.5 h-3.5 text-[#855E1B]" />
                      SPACEPETS Application
                    </span>
                    <span className="text-[11px] font-medium text-[#855E1B]">Letter P • Promise</span>
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed italic">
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
