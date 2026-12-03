"use client";

import { useState } from "react";
import { AppLayout } from "@/components/app/AppLayout";
import {
  HeartIcon,
  ShieldCheckIcon,
  SparklesIcon,
  CheckCircleIcon,
  DollarSignIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { PillTabs } from "@/components/ui/PillTabs";

const GIVING_AMOUNTS = [10, 25, 50, 100];

export default function DonatePage() {
  const [selectedAmount, setSelectedAmount] = useState<number>(25);
  const [frequency, setFrequency] = useState<"one-time" | "monthly">("monthly");
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorName, setDonorName] = useState<string>("");
  const [donorEmail, setDonorEmail] = useState<string>("");
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const activeAmount = customAmount ? parseFloat(customAmount) || 0 : selectedAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8 sm:space-y-10 pb-12">
        {/* Top Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
            <HeartIcon className="w-3.5 h-3.5 text-rose-700" />
            <span>Ministry &amp; Tool Development Support</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#0F2042] tracking-tight">
            Partner with <span className="gold-text-gradient">IBS Studio</span>
          </h1>

          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            Your generosity keeps IBS Studio free and accessible for pastors, students, and small groups studying Scripture inductively.
          </p>
        </div>

        {/* Pledge Recorded Notice */}
        {isSubmitted && (
          <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircleIcon className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#0F2042]">
                  Thank you for your pledge interest
                </h2>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Online payment processing is not yet connected. Your designated gift of ${activeAmount} USD ({frequency}) was not charged.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSubmitted(false)}
              className="shrink-0"
            >
              Reset Form
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column: Giving Form (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl surface-elevated p-6 sm:p-8 space-y-6">
            {/* Frequency Selector */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#0F2042] uppercase tracking-wider block">
                Giving Frequency
              </span>
              <PillTabs
                items={[
                  { id: "monthly" as const, label: "Monthly Partner" },
                  { id: "one-time" as const, label: "One-Time Gift" },
                ]}
                value={frequency}
                onChange={setFrequency}
                ariaLabel="Giving frequency"
                layoutId="donate-frequency-pill"
                fullWidth
                size="md"
              />
            </div>

            {/* Amount Grid */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#0F2042] uppercase tracking-wider block">
                Select Amount (USD)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {GIVING_AMOUNTS.map((amount) => {
                  const isSelected = !customAmount && selectedAmount === amount;
                  return (
                    <button
                      key={amount}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedAmount(amount);
                        setCustomAmount("");
                      }}
                      className={`min-h-[56px] p-3 rounded-xl border text-center transition-colors cursor-pointer tabular-nums ${
                        isSelected
                          ? "bg-[#0F2042] border-[#0F2042] text-white shadow-xs"
                          : "bg-[#FAF7F2] border-black/10 text-[#0F2042] hover:bg-[#F3EFE6]"
                      }`}
                    >
                      <div className="text-lg font-bold font-serif">${amount}</div>
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <label htmlFor="donate-custom-amount" className="sr-only">
                  Custom amount in USD
                </label>
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#64748B]">
                  <DollarSignIcon className="w-4 h-4" />
                </div>
                <input
                  id="donate-custom-amount"
                  type="number"
                  placeholder="Or enter custom amount"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  min="1"
                  step="any"
                  className="w-full min-h-[42px] pl-9 pr-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-[#161B26] text-xs placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                />
              </div>
            </div>

            {/* Donor Info Form */}
            <form onSubmit={handleSubmit} className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <label htmlFor="donor-name" className="text-xs font-bold text-[#0F2042] block">
                  Full Name
                </label>
                <input
                  id="donor-name"
                  type="text"
                  required
                  placeholder="Your name"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="donor-email" className="text-xs font-bold text-[#0F2042] block">
                  Receipt Email Address
                </label>
                <input
                  id="donor-email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                disabled={activeAmount <= 0}
                className="mt-2"
              >
                <HeartIcon className="w-4 h-4 text-[#F3E5AB]" />
                <span>
                  {frequency === "monthly" ? "Pledge Monthly:" : "Pledge One-Time:"} ${activeAmount} USD
                </span>
              </Button>
            </form>
          </div>

          {/* Right Column: Mission & Stewardship (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl surface-elevated p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5E4] text-[#855E1B] flex items-center justify-center border border-[#C5A059]/40">
                  <SparklesIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0F2042]">Where Your Gift Goes</h2>
                  <p className="text-[11px] text-[#475569]">Supporting open Scripture tools</p>
                </div>
              </div>

              <div className="space-y-3 text-xs text-[#475569]">
                <div className="flex items-start gap-2.5">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0F2042]">Original Language Lexicons:</strong> Maintaining Strong&apos;s Greek and Hebrew study references.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0F2042]">Cloud Study Sync:</strong> Keeping personal study notebooks free for churches and small groups.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0F2042]">SPACEPETS Resources:</strong> Developing guided inductive study materials and translations.
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl surface-elevated p-6 sm:p-7 space-y-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheckIcon className="w-5 h-5 text-[#855E1B]" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F2042]">
                  Stewardship &amp; Privacy
                </h2>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">
                Contributions support inductive Bible study tooling, theological content curation, and hosting infrastructure.
              </p>
              <div className="pt-2 border-t border-black/8 text-[11px] text-[#64748B]">
                Questions? Contact <span className="font-semibold text-[#855E1B]">support@ibs-studio.org</span>.
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
