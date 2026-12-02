"use client";

import { useState } from "react";
import { AppLayout } from "@/components/app/AppLayout";
import {
  Heart,
  ShieldCheck,
  CreditCard,
  Building2,
  Sparkles,
  CheckCircle2,
  DollarSign,
  Globe,
} from "lucide-react";

const GIVING_TIERS = [
  {
    amount: 10,
    label: "Scripture Reader",
    desc: "Provides Strong's Greek & Hebrew cross-referencing for 5 student scholars.",
  },
  {
    amount: 25,
    label: "Inductive Scholar",
    desc: "Funds server infrastructure for inductive observation workflows and SPACEPETS trackers.",
    popular: true,
  },
  {
    amount: 50,
    label: "Ministry Partner",
    desc: "Enables church small-group inductive curriculum development and offline Bible exports.",
  },
  {
    amount: 100,
    label: "Kingdom Patron",
    desc: "Supports translation access across multiple languages and worldwide pastoral training.",
  },
];

export default function DonatePage() {
  const [selectedTier, setSelectedTier] = useState<number>(25);
  const [frequency, setFrequency] = useState<"one-time" | "monthly">("monthly");
  const [customAmount, setCustomAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "bank" | "paypal">("card");
  const [donorName, setDonorName] = useState<string>("");
  const [donorEmail, setDonorEmail] = useState<string>("");
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const activeAmount = customAmount ? parseFloat(customAmount) || 0 : selectedTier;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8 sm:space-y-12 pb-12">
        {/* Top Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
            <Heart className="w-3.5 h-3.5 fill-rose-500/30" />
            <span>Ministry &amp; Tool Development Support</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-white tracking-tight">
            Partner with <span className="gold-text-gradient">IBS Studio</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Your generosity keeps IBS Studio free and accessible for pastors, missionaries, students, and small groups worldwide studying Scripture inductively.
          </p>
        </div>

        {/* Success Modal / Notice */}
        {isSubmitted && (
          <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in shadow-xl">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <h4 className="text-base font-bold text-white">
                  Placeholder Submission Received
                </h4>
                <p className="text-xs text-emerald-300/90 mt-0.5">
                  Thank you! Payment gateway integration placeholder active. Your designated amount is ${activeAmount} ({frequency}).
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsSubmitted(false)}
              className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Reset Form
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Giving Form (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl bg-[#0C121D] border border-[#16253A] p-6 sm:p-8 space-y-6 shadow-2xl">
            {/* Giving Frequency Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Giving Frequency
              </label>
              <div className="grid grid-cols-2 gap-2 bg-[#060B12] p-1.5 rounded-2xl border border-[#16253A]">
                <button
                  type="button"
                  onClick={() => setFrequency("monthly")}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    frequency === "monthly"
                      ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] shadow-md"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Monthly Partner
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency("one-time")}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    frequency === "one-time"
                      ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] shadow-md"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  One-Time Gift
                </button>
              </div>
            </div>

            {/* Giving Amount Grid */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Select Amount (USD)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {GIVING_TIERS.map((tier) => {
                  const isSelected = !customAmount && selectedTier === tier.amount;
                  return (
                    <button
                      key={tier.amount}
                      type="button"
                      onClick={() => {
                        setSelectedTier(tier.amount);
                        setCustomAmount("");
                      }}
                      className={`p-3 rounded-2xl border text-center transition-all cursor-pointer relative ${
                        isSelected
                          ? "bg-[#182333] border-[#C5A059] text-white shadow-lg"
                          : "bg-[#060B12] border-[#16253A] text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      {tier.popular && (
                        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#C5A059] text-[#0A192F]">
                          Popular
                        </span>
                      )}
                      <div className="text-xl font-bold font-serif">${tier.amount}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{tier.label}</div>
                    </button>
                  );
                })}
              </div>

              {/* Custom Amount Input */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <DollarSign className="w-4 h-4" />
                </div>
                <input
                  type="number"
                  placeholder="Or enter custom amount"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  min="1"
                  step="any"
                  className="w-full pl-9 pr-4 py-3 rounded-2xl bg-[#060B12] border border-[#16253A] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#C5A059] transition-colors"
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Payment Method (Placeholders)
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                    paymentMethod === "card"
                      ? "bg-[#182333] border-[#C5A059] text-white"
                      : "bg-[#060B12] border-[#16253A] text-slate-400 hover:text-white"
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-[#C5A059]" />
                  <span className="text-[11px] font-semibold">Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("bank")}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                    paymentMethod === "bank"
                      ? "bg-[#182333] border-[#C5A059] text-white"
                      : "bg-[#060B12] border-[#16253A] text-slate-400 hover:text-white"
                  }`}
                >
                  <Building2 className="w-4 h-4 text-sky-400" />
                  <span className="text-[11px] font-semibold">Bank Wire</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("paypal")}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                    paymentMethod === "paypal"
                      ? "bg-[#182333] border-[#C5A059] text-white"
                      : "bg-[#060B12] border-[#16253A] text-slate-400 hover:text-white"
                  }`}
                >
                  <Globe className="w-4 h-4 text-emerald-400" />
                  <span className="text-[11px] font-semibold">PayPal</span>
                </button>
              </div>
            </div>

            {/* Payment Method Details (Placeholders) */}
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              {paymentMethod === "card" && (
                <div className="space-y-3 p-4 rounded-2xl bg-[#060B12] border border-[#16253A]">
                  <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
                    <span>Credit or Debit Card Gateway</span>
                    <span className="text-[#C5A059] font-mono text-[10px]">Stripe / Paystack Placeholder</span>
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Cardholder Full Name"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C121D] border border-[#1E2E42] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#C5A059]"
                    />
                    <input
                      type="email"
                      placeholder="Receipt Email Address"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C121D] border border-[#1E2E42] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#C5A059]"
                    />
                    <input
                      type="text"
                      placeholder="Card Number: •••• •••• •••• ••••"
                      disabled
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C121D] border border-[#1E2E42] text-xs text-slate-400 cursor-not-allowed"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="MM / YY"
                        disabled
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C121D] border border-[#1E2E42] text-xs text-slate-400 cursor-not-allowed"
                      />
                      <input
                        type="text"
                        placeholder="CVC"
                        disabled
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C121D] border border-[#1E2E42] text-xs text-slate-400 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === "bank" && (
                <div className="space-y-3 p-4 rounded-2xl bg-[#060B12] border border-[#16253A] text-xs">
                  <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800">
                    <span>Direct Wire / Bank Details Placeholder</span>
                    <span className="text-sky-400 font-mono text-[10px]">ACH / SEPA / SWIFT</span>
                  </div>

                  <div className="space-y-2 text-slate-300">
                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">Account Name:</span>
                      <span className="font-mono text-white">[Ministry Account Name Placeholder]</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">Bank Name:</span>
                      <span className="font-mono text-white">[Bank Institution Placeholder]</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">Account Number / IBAN:</span>
                      <span className="font-mono text-white">XXXX-XXXX-XXXX-XXXX</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-400">SWIFT / Routing:</span>
                      <span className="font-mono text-white">XXXXXXXX / 000000000</span>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === "paypal" && (
                <div className="p-4 rounded-2xl bg-[#060B12] border border-[#16253A] text-xs text-center space-y-3">
                  <p className="text-slate-400">
                    Clicking below will connect to the designated PayPal gateway placeholder.
                  </p>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 font-mono text-[11px]">
                    paypal.me/[placeholder-username]
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#E5C378] text-[#0A192F] font-bold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Heart className="w-4 h-4 fill-[#0A192F]" />
                <span>
                  {frequency === "monthly" ? "Give Monthly:" : "Give One-Time:"} ${activeAmount} USD
                </span>
              </button>
            </form>
          </div>

          {/* Right Column: Mission, Transparency & Stewardship (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Impact Card */}
            <div className="rounded-3xl bg-[#0C121D] border border-[#16253A] p-6 sm:p-7 space-y-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#C5A059]/15 text-[#F3E5AB] flex items-center justify-center border border-[#C5A059]/30">
                  <Sparkles className="w-5 h-5 text-[#C5A059]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Where Your Gift Goes</h3>
                  <p className="text-[11px] text-slate-400">100% committed to Scripture tools</p>
                </div>
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Original Language Lexicons:</strong> Integrating Strong&apos;s Greek and Hebrew definitions and cross-references.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Global Inductive Access:</strong> Hosting free cloud synchronization for students, pastors, and church planters in under-resourced regions.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>SPACEPETS Curriculum:</strong> Publishing open small-group inductive studies and practical workshops.
                  </span>
                </div>
              </div>
            </div>

            {/* Stewardship Guarantee */}
            <div className="rounded-3xl bg-[#0C121D] border border-[#16253A] p-6 sm:p-7 space-y-3 shadow-xl">
              <div className="flex items-center gap-2.5 text-slate-300">
                <ShieldCheck className="w-5 h-5 text-[#C5A059]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                  Stewardship &amp; Privacy
                </h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                All contributions are used solely for inductive study tool engineering, theological content accuracy, and global outreach. Your financial details are handled through industry-standard encryption.
              </p>
              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
                Need help or have questions? Contact our donor support team at <span className="text-[#C5A059]">support@ibs-studio.org</span>.
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
