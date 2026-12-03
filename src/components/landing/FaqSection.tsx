"use client";

import { useState } from "react";
import { HelpCircleIcon, ChevronDownIcon } from "@/components/ui/icons";

export function FaqSection() {
  const faqs = [
    {
      q: "What makes the Inductive Bible Study method different from typical devotionals?",
      a: "Typical devotionals often start with a human topic or feeling and look for Bible verses to support it (deductive). Inductive study reverses this: you start with the inspired text itself, carefully observing what it says and interpreting authorial intent before formulating personal application. This protects against taking verses out of context.",
    },
    {
      q: "What is the SPACEPETS application framework?",
      a: "SPACEPETS is an acclaimed 9-lens inductive checklist: Sin to confess, Promise to claim, Attitude to change, Command to obey, Example to follow, Prayer to pray, Error to avoid, Truth to believe, and Something to praise God for. It ensures your application is specific, actionable, and heart-transforming rather than vague.",
    },
    {
      q: "Do I need to know Greek or Hebrew to use this?",
      a: "Not at all. IBS Studio integrates original-language Strong's Concordance numbers, transliterations, and layman-friendly definitions directly into the reading mode. You simply tap or click any key term to see its original nuance, root meaning, and biblical frequency without needing prior language training.",
    },
    {
      q: "How do I create an account and get started?",
      a: "Registration is open and free. Simply sign up with your email and password or Google account to immediately start personal study projects, save Strong's lexicon word notes, and apply the SPACEPETS discipleship rubric to any chapter of Scripture.",
    },
    {
      q: "What is the difference between Full Analysis and Step-by-Step Guided Study?",
      a: "Full Analysis is like an enriched, scholarly study Bible writeup—ideal for sermon preparation, devotional reading, or quick reference. Step-by-Step guided study is an interactive wizard where you answer inductive questions yourself, receive grounded AI feedback on your answers, and save personal insights to your notebook.",
    },
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-16 sm:py-24 relative overflow-hidden bg-[#F3EFE6]/60 border-y border-black/6 w-full"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/40 text-xs font-semibold text-[#855E1B]">
            <HelpCircleIcon className="w-3.5 h-3.5 text-[#9E7324]" />
            <span>Common Questions</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F2042] tracking-tight">
            Frequently Asked <span className="gold-text-gradient">Questions</span>
          </h2>
        </div>

        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div
                key={faq.q}
                className="rounded-2xl surface-card overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#FAF7F2] transition-colors duration-150"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#0F2042]">
                    {faq.q}
                  </span>
                  <ChevronDownIcon
                    aria-hidden="true"
                    className={`w-5 h-5 text-[#855E1B] shrink-0 transition-transform duration-200 ease-out ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  id={panelId}
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-5 pt-2 text-xs sm:text-sm text-[#475569] leading-relaxed border-t border-black/6">
                      {faq.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
