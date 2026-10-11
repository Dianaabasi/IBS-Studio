"use client";

import { motion } from "framer-motion";
import { BookOpen, Layers, CheckCircle2, ArrowRight } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Select a Book or Plan",
      description:
        "Choose any book of Scripture, explore canonical texts by literary genre, or pick up right where you left off on your personal study streak.",
      badge: "Discovery",
    },
    {
      step: "02",
      title: "Choose Your Study Path",
      description:
        "Pick 'Full Analysis' for pre-written scholarly commentary, or 'Step-by-Step' to work through the inductive questions yourself with AI review.",
      badge: "Flexibility",
    },
    {
      step: "03",
      title: "Observe, Interpret & Apply",
      description:
        "Use interactive Greek/Hebrew Strong's tools, evaluate historical context, and apply personal SPACEPETS takeaways saved to your private notebook.",
      badge: "Transformation",
    },
  ];

  return (
    <section id="how-it-works" className="py-14 sm:py-20 md:py-28 relative overflow-hidden bg-[#0A192F]/50 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16 space-y-3">
          <span className="text-[11px] sm:text-xs uppercase font-bold tracking-widest text-[#C5A059]">
            Simple 3-Step Rhythm
          </span>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            How Inductive Study <span className="gold-text-gradient">Works</span>
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-slate-300">
            From first impression to life application in three intuitive stages.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative max-w-5xl mx-auto">
          {steps.map((step, idx) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15 }}
              className="relative rounded-2xl glass-panel bg-[#0F2042]/70 border border-[#1A2F5A] hover:border-[#C5A059]/50 p-6 flex flex-col justify-between group transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black font-mono text-[#C5A059]/40 group-hover:text-[#C5A059] transition-colors">
                    {step.step}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-white/5 text-slate-300 border border-white/10">
                    {step.badge}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#1A2F5A]/60 flex items-center text-xs font-semibold text-[#E5C378]">
                <span>Stage {step.step} Workflow</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
