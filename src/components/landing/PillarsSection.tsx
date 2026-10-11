"use client";

import { motion } from "framer-motion";
import { Eye, Compass, HeartHandshake, CheckCircle, Search, Languages, CheckSquare } from "lucide-react";

export function PillarsSection() {
  const pillars = [
    {
      step: "Pillar 01",
      title: "Observation",
      question: "What does it say?",
      icon: Eye,
      tag: "The Foundation",
      description:
        "Before asking what a text means to us, we must first see clearly what is on the page. We look for the obvious facts: who, what, where, when, repeated key terms, structure, and literary tone.",
      details: [
        "Identifies characters, geography & historical events",
        "Tracks repeated keywords & core thematic markers",
        "Encourages personal paraphrasing of the passage",
      ],
      color: "from-sky-500/20 via-sky-600/10 to-transparent",
      borderColor: "border-sky-500/30",
      accent: "text-sky-400",
    },
    {
      step: "Pillar 02",
      title: "Interpretation",
      question: "What does it mean?",
      icon: Compass,
      tag: "Authorial Intent",
      description:
        "Arrive at the original author's intended meaning for the original audience. We do not impose our own opinions; we investigate historical-cultural background and original Greek/Hebrew terms.",
      details: [
        "Uncovers historical, cultural & geographical context",
        "Original-language Strong's Greek/Hebrew word studies",
        "Harmonizes context: 'There is only ONE true interpretation'",
      ],
      color: "from-[#C5A059]/20 via-[#D4AF37]/10 to-transparent",
      borderColor: "border-[#C5A059]/40",
      accent: "text-[#E5C378]",
    },
    {
      step: "Pillar 03",
      title: "Application",
      question: "What does it mean to me?",
      icon: HeartHandshake,
      tag: "Life Transformation",
      description:
        "Interpretation is acquiring knowledge; application is putting that truth into action. While a passage has only one interpretation, it has multiple personal applications via the SPACEPETS checklist.",
      details: [
        "Guided by the 9-point SPACEPETS discipleship rubric",
        "Moves from intellectual comprehension to changed affections",
        "Focuses on concrete, actionable obedience and prayer",
      ],
      color: "from-emerald-500/20 via-emerald-600/10 to-transparent",
      borderColor: "border-emerald-500/30",
      accent: "text-emerald-400",
    },
  ];

  return (
    <section id="method" className="py-14 sm:py-20 md:py-28 relative overflow-hidden w-full">
      {/* Background divider glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-[#0F2042]/50 blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16 space-y-3">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-[11px] sm:text-xs uppercase font-bold tracking-widest text-[#C5A059]"
          >
            The Theological Engine
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight"
          >
            The Three Pillars of <br />
            <span className="gold-text-gradient">Inductive Bible Study</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto"
          >
            Adopted by generations of biblical scholars and pastors, this method guarantees that Scripture speaks for itself before we draw personal conclusions.
          </motion.p>
        </div>

        {/* 3 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-8">
          {pillars.map((pillar, index) => {
            const IconComponent = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className={`relative rounded-2xl glass-panel bg-gradient-to-b ${pillar.color} p-5 sm:p-8 border ${pillar.borderColor} glass-panel-hover flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-mono font-semibold tracking-wider text-slate-400">
                      {pillar.step}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-white/10 text-slate-200 border border-white/15">
                      {pillar.tag}
                    </span>
                  </div>

                  <div className="w-12 h-12 rounded-xl bg-[#0F2042] border border-[#C5A059]/40 flex items-center justify-center mb-5 shadow-lg">
                    <IconComponent className={`w-6 h-6 ${pillar.accent}`} />
                  </div>

                  <h3 className="text-2xl font-bold text-white mb-1">{pillar.title}</h3>
                  <p className={`text-sm font-semibold italic ${pillar.accent} mb-4`}>
                    &ldquo;{pillar.question}&rdquo;
                  </p>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                    {pillar.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#1A2F5A]/60 space-y-2.5">
                  {pillar.details.map((detail) => (
                    <div key={detail} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle className={`w-4 h-4 shrink-0 mt-0.5 ${pillar.accent}`} />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
