"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { PillarsSection } from "@/components/landing/PillarsSection";
import { InteractiveStudyDemo } from "@/components/landing/InteractiveStudyDemo";
import { SpacepetsExplorer } from "@/components/landing/SpacepetsExplorer";
import { GenreShowcase } from "@/components/landing/GenreShowcase";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { FaqSection } from "@/components/landing/FaqSection";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { Footer } from "@/components/landing/Footer";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [user, loading, router]);

  if (user) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-2 border-[#9E7324] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-[#475569] mt-3 font-medium">
          Redirecting to Study Dashboard...
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full min-h-screen bg-[#FAF7F2] text-[#161B26] overflow-x-hidden flex flex-col items-center font-sans">
      {/* Subtle warm parchment ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[620px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(197,160,89,0.14),transparent)]"
      />

      {/* Sticky Light Glass Navbar */}
      <Navbar />

      {/* Main Content Layer */}
      <main id="main-content" className="relative z-10 w-full flex flex-col items-center">
        <HeroSection />
        <PillarsSection />
        <InteractiveStudyDemo />
        <SpacepetsExplorer />
        <GenreShowcase />
        <HowItWorks />
        <FaqSection />
        <CtaBanner />
      </main>

      <Footer />
    </div>
  );
}
