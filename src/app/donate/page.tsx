"use client";

import { useState } from "react";
import { AppLayout } from "@/components/app/AppLayout";
import {
  HeartIcon,
  ShieldCheckIcon,
  SparklesIcon,
  CheckCircleIcon,
  DollarSignIcon,
  CopyIcon,
  CheckIcon,
  GlobeIcon,
  BookOpenIcon,
  ExternalLinkIcon,
  LayersIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { PillTabs } from "@/components/ui/PillTabs";

const GIVING_AMOUNTS = [
  { amount: 10, impact: "Covers ~1,500 live Strong's & chapter study queries" },
  { amount: 25, impact: "Powers a month of audio narration for 20 students" },
  { amount: 50, impact: "Supports cloud notebook sync for an entire small group" },
  { amount: 100, impact: "Sustains open-web commentary & Scripture API hosting" },
];

const EVM_WALLET_ADDRESS = "0xc4c30edb1919f4b54e6bb75aa70c296d053d1f1e";

const EVM_NETWORKS = [
  { id: "ethereum", label: "Ethereum", explorer: "https://etherscan.io/address/" },
  { id: "base", label: "Base", explorer: "https://basescan.org/address/" },
  { id: "arbitrum", label: "Arbitrum", explorer: "https://arbiscan.io/address/" },
  { id: "optimism", label: "Optimism", explorer: "https://optimistic.etherscan.io/address/" },
  { id: "polygon", label: "Polygon", explorer: "https://polygonscan.com/address/" },
  { id: "bnb", label: "BNB Chain", explorer: "https://bscscan.com/address/" },
] as const;

export default function DonatePage() {
  const [givingMethod, setGivingMethod] = useState<"crypto" | "pledge">("crypto");
  const [selectedNetworkId, setSelectedNetworkId] =
    useState<(typeof EVM_NETWORKS)[number]["id"]>("ethereum");
  const [copiedWallet, setCopiedWallet] = useState(false);

  // Pledge form state (for upcoming Card / Bank / PayPal methods)
  const [selectedAmount, setSelectedAmount] = useState<number>(25);
  const [frequency, setFrequency] = useState<"one-time" | "monthly">("monthly");
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorName, setDonorName] = useState<string>("");
  const [donorEmail, setDonorEmail] = useState<string>("");
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const activeAmount = customAmount ? parseFloat(customAmount) || 0 : selectedAmount;
  const activeNetwork =
    EVM_NETWORKS.find((n) => n.id === selectedNetworkId) || EVM_NETWORKS[0];
  const selectedTierImpact =
    GIVING_AMOUNTS.find((g) => g.amount === selectedAmount)?.impact ||
    "Directly funds open Inductive Bible Study tools and hosting.";

  const handleCopyWallet = async () => {
    try {
      await navigator.clipboard.writeText(EVM_WALLET_ADDRESS);
      setCopiedWallet(true);
      setTimeout(() => setCopiedWallet(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 pb-12">
        {/* Editorial Stewardship Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-[#0F2042] text-white p-6 sm:p-10 border border-[#C5A059]/30 shadow-[0_18px_45px_-20px_rgba(15,32,66,0.55)]">
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(197,160,89,0.22),transparent_70%)] pointer-events-none"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#F3E5AB] text-xs font-semibold">
                <HeartIcon className="w-3.5 h-3.5 text-rose-300" />
                <span>Ministry &amp; Open-Scripture Stewardship</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-serif font-bold tracking-tight leading-tight">
                Keep Inductive Bible Study{" "}
                <span className="text-[#F3E5AB]">Free for the Church</span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Every gift directly sustains live Scripture translations, audio narration, original-language Strong&apos;s lookups, and cloud Study Notebooks for pastors, students, and small groups worldwide.
              </p>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-2.5">
              <div className="p-3.5 rounded-2xl bg-white/8 border border-white/12">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#F3E5AB] block">
                  100% Free Access
                </span>
                <span className="text-xs text-slate-200 mt-0.5 block">
                  No paywalls on Scripture, audio, or Study Studio.
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/8 border border-white/12">
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#F3E5AB] block">
                  Active Channel
                </span>
                <span className="text-xs text-slate-200 mt-0.5 block">
                  EVM Crypto live now • Card &amp; Bank coming soon.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Pledge Recorded Notice */}
        {isSubmitted && (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircleIcon className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#0F2042]">
                  Thank you for your pledge interest
                </h2>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Card/Bank processing is not yet connected, so your ${activeAmount} USD ({frequency}) pledge was not charged. You can give immediately via the Crypto (EVM) tab.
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

        {/* Main 12-Column Giving Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column: Giving Method & Action (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl surface-elevated p-5 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-black/8">
              <div>
                <h2 className="text-lg font-serif font-bold text-[#0F2042]">
                  Choose How to Give
                </h2>
                <p className="text-xs text-[#64748B]">
                  Instant on-chain giving is live; traditional rails are on the way.
                </p>
              </div>

              <PillTabs
                items={[
                  {
                    id: "crypto" as const,
                    label: "Crypto (EVM)",
                    badge: "Live",
                  },
                  {
                    id: "pledge" as const,
                    label: "Card / Bank",
                    badge: "Soon",
                  },
                ]}
                value={givingMethod}
                onChange={setGivingMethod}
                ariaLabel="Payment method"
                layoutId="donate-method-pill"
                size="sm"
              />
            </div>

            {/* TAB 1: CRYPTO (EVM) TREASURY CARD */}
            {givingMethod === "crypto" && (
              <div className="space-y-5">
                {/* Network Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F2042]">
                      1. Select EVM Network
                    </span>
                    <span className="text-[11px] font-medium text-[#855E1B]">
                      Same address across all EVM chains
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {EVM_NETWORKS.map((net) => {
                      const active = net.id === selectedNetworkId;
                      return (
                        <button
                          key={net.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedNetworkId(net.id)}
                          className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? "bg-[#0F2042] text-white border-[#0F2042]"
                              : "bg-[#FAF7F2] text-[#475569] border-black/10 hover:text-[#0F2042]"
                          }`}
                        >
                          {net.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Concentric Vault Address Card */}
                <div className="rounded-2xl bg-[#FAF7F2] border border-black/10 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GlobeIcon className="w-4 h-4 text-[#855E1B]" />
                      <span className="text-xs font-bold text-[#0F2042]">
                        {activeNetwork.label} Deposit Address
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                      ETH • USDC • USDT • DAI
                    </span>
                  </div>

                  <div className="rounded-xl bg-white border border-black/10 p-3.5 sm:p-4">
                    <code className="text-xs sm:text-sm font-mono font-semibold text-[#0F2042] break-all select-all leading-relaxed block">
                      {EVM_WALLET_ADDRESS}
                    </code>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <Button
                      type="button"
                      variant={copiedWallet ? "soft" : "primary"}
                      size="md"
                      onClick={() => void handleCopyWallet()}
                      className="flex-1"
                    >
                      {copiedWallet ? (
                        <>
                          <CheckIcon className="w-4 h-4 text-emerald-700" />
                          <span>Address Copied to Clipboard</span>
                        </>
                      ) : (
                        <>
                          <CopyIcon className="w-4 h-4 text-[#F3E5AB]" />
                          <span>Copy EVM Wallet Address</span>
                        </>
                      )}
                    </Button>

                    <a
                      href={`${activeNetwork.explorer}${EVM_WALLET_ADDRESS}`}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[42px] px-4 rounded-full bg-white border border-black/12 text-xs font-semibold text-[#0F2042] hover:bg-[#F3EFE6] transition-colors inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <span>View on {activeNetwork.label}</span>
                      <ExternalLinkIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                    </a>
                  </div>
                </div>

                {/* Helpful Notice */}
                <div className="p-4 rounded-2xl bg-[#FAF5E4]/65 border border-[#C5A059]/40 flex items-start gap-3 text-xs text-[#475569]">
                  <SparklesIcon className="w-4 h-4 text-[#855E1B] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Prefer to give by <strong className="text-[#0F2042]">Card, Bank Transfer, or PayPal</strong>? Those payment rails are coming soon—you can switch to the{" "}
                    <button
                      type="button"
                      onClick={() => setGivingMethod("pledge")}
                      className="font-bold text-[#855E1B] underline underline-offset-2 cursor-pointer"
                    >
                      Card / Bank tab
                    </button>{" "}
                    to record an early pledge.
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: COMING SOON — PLEDGE & NOTIFY */}
            {givingMethod === "pledge" && (
              <div className="space-y-5">
                <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 leading-relaxed">
                  <strong>Coming Later:</strong> Card, Bank Transfer, and PayPal checkout are being connected. Submitting below records your pledge interest without charging anything.
                </div>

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
                    {GIVING_AMOUNTS.map(({ amount }) => {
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
                          className={`min-h-[54px] p-3 rounded-xl border text-center transition-colors cursor-pointer tabular-nums ${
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

                  <p className="text-[11px] text-[#855E1B] font-medium">
                    {selectedTierImpact}
                  </p>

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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                        Receipt Email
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
                      {frequency === "monthly" ? "Record Monthly Pledge:" : "Record One-Time Pledge:"} ${activeAmount} USD
                    </span>
                  </Button>
                </form>
              </div>
            )}
          </div>

          {/* Right Column: Impact Allocation & Stewardship (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl surface-elevated p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5E4] text-[#855E1B] flex items-center justify-center border border-[#C5A059]/40 shrink-0">
                  <LayersIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0F2042]">Where Your Gift Goes</h2>
                  <p className="text-[11px] text-[#475569]">3 core ministry allocations</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/8 flex items-start gap-3">
                  <BookOpenIcon className="w-4 h-4 text-[#855E1B] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <span className="font-bold text-[#0F2042] block">
                      Scripture, Audio &amp; Commentaries
                    </span>
                    <span className="text-[#475569] leading-relaxed">
                      Keeps 6 English translations, chapter audio narration, and open-web commentaries fast and free.
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/8 flex items-start gap-3">
                  <SparklesIcon className="w-4 h-4 text-[#855E1B] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <span className="font-bold text-[#0F2042] block">
                      Strong&apos;s &amp; Study Studio AI
                    </span>
                    <span className="text-[#475569] leading-relaxed">
                      Funds live Hebrew/Greek word lookups, chapter guides, and inductive pastoral reviews.
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/8 flex items-start gap-3">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <span className="font-bold text-[#0F2042] block">
                      Cloud Notebooks for Churches
                    </span>
                    <span className="text-[#475569] leading-relaxed">
                      Stores personal outlines, cross-references, and SPACEPETS applications securely.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl surface-elevated p-6 sm:p-7 space-y-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheckIcon className="w-5 h-5 text-[#855E1B]" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F2042]">
                  Stewardship &amp; Transparency
                </h2>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">
                IBS Studio is built to serve the global Body of Christ without ads, data selling, or gated Scripture study features.
              </p>
              <div className="pt-2 border-t border-black/8 text-[11px] text-[#64748B]">
                Questions or ministry partnership?{" "}
                <span className="font-semibold text-[#855E1B]">ahbeednoble007@gmail.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
