"use client";

import { EyeIcon, CompassIcon, HeartHandshakeIcon, CheckCircleIcon } from "@/components/ui/icons";

export function PillarsSection() {
  const pillars = [
    {
      step: "Pillar 01",
      title: "Observation",
      question: "What does it say?",
      icon: EyeIcon,
      tag: "The Foundation",
      description:
        "Before asking what a text means to us, we must first see clearly what is on the page. We look for the obvious facts: who, what, where, when, repeated key terms, structure, and literary tone.",
      details: [
        "Identifies characters, geography & historical events",
        "Tracks repeated keywords & core thematic markers",
        "Encourages personal paraphrasing of the passage",
      ],
      iconBox: "bg-sky-50 border-sky-200 text-sky-700",
      accent: "text-sky-700",
      checkColor: "text-sky-600",
    },
    {
      step: "Pillar 02",
      title: "Interpretation",
      question: "What does it mean?",
      icon: CompassIcon,
      tag: "Authorial Intent",
      description:
        "Arrive at the original author's intended meaning for the original audience. We do not impose our own opinions; we investigate historical-cultural background and original Greek/Hebrew terms.",
      details: [
        "Uncovers historical, cultural & geographical context",
        "Original-language Strong's Greek/Hebrew word studies",
        "Harmonizes context: 'There is only ONE true interpretation'",
      ],
      iconBox: "bg-[#FAF5E4] border-[#C5A059]/40 text-[#855E1B]",
      accent: "text-[#855E1B]",
      checkColor: "text-[#9E7324]",
    },
    {
      step: "Pillar 03",
      title: "Application",
      question: "What does it mean to me?",
      icon: HeartHandshakeIcon,
      tag: "Life Transformation",
      description:
        "Interpretation is acquiring knowledge; application is putting that truth into action. While a passage has only one interpretation, it has multiple personal applications via the SPACEPETS checklist.",
      details: [
        "Guided by the 9-point SPACEPETS discipleship rubric",
        "Moves from intellectual comprehension to changed affections",
        "Focuses on concrete, actionable obedience and prayer",
      ],
      iconBox: "bg-emerald-50 border-emerald-200 text-emerald-700",
      accent: "text-emerald-700",
      checkColor: "text-emerald-600",
    },
  ];

  return (
    <section id="method" className="py-16 sm:py-20 md:py-24 relative overflow-hidden w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <span className="text-xs uppercase font-bold tracking-widest text-[#855E1B]">
            The Theological Engine
          </span>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#0F2042] tracking-tight">
            The Three Pillars of <br />
            <span className="gold-text-gradient">Inductive Bible Study</span>
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl mx-auto">
            Adopted by generations of biblical scholars and pastors, this method guarantees that Scripture speaks for itself before we draw personal conclusions.
          </p>
        </div>

        {/* 3 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {pillars.map((pillar) => {
            const IconComponent = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="relative rounded-2xl surface-card surface-card-hover p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-mono font-semibold tracking-wider text-[#64748B]">
                      {pillar.step}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#F3EFE6] text-[#475569] border border-black/8">
                      {pillar.tag}
                    </span>
                  </div>

                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-5 ${pillar.iconBox}`}>
                    <IconComponent className="w-6 h-6" />
                  </div>

                  <h3 className="text-2xl font-bold text-[#0F2042] mb-1">{pillar.title}</h3>
                  <p className={`text-sm font-semibold italic ${pillar.accent} mb-4`}>
                    &ldquo;{pillar.question}&rdquo;
                  </p>

                  <p className="text-sm text-[#475569] leading-relaxed mb-6">
                    {pillar.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-black/8 space-y-2.5">
                  {pillar.details.map((detail) => (
                    <div key={detail} className="flex items-start gap-2 text-xs text-[#475569]">
                      <CheckCircleIcon className={`w-4 h-4 shrink-0 mt-0.5 ${pillar.checkColor}`} />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
