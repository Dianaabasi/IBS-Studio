"use client";

import { ArrowRightIcon } from "@/components/ui/icons";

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
    <section id="how-it-works" className="py-16 sm:py-24 relative overflow-hidden w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <span className="text-xs uppercase font-bold tracking-widest text-[#855E1B]">
            Simple 3-Step Rhythm
          </span>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#0F2042] tracking-tight">
            How Inductive Study <span className="gold-text-gradient">Works</span>
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">
            From first impression to life application in three intuitive stages.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 relative max-w-5xl mx-auto">
          {steps.map((step) => (
            <div
              key={step.step}
              className="relative rounded-2xl surface-card surface-card-hover p-6 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black font-mono text-[#C5A059] group-hover:text-[#855E1B] transition-colors duration-150">
                    {step.step}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase bg-[#F3EFE6] text-[#475569] border border-black/8">
                    {step.badge}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F2042] mb-2">{step.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-black/8 flex items-center text-xs font-semibold text-[#855E1B]">
                <span>Stage {step.step} Workflow</span>
                <ArrowRightIcon className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform duration-150 ease-out" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
