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
import { WorkspaceLoader } from "@/components/app/WorkspaceLoader";

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();

  // Warm the /dashboard route in the background while on the landing page
  useEffect(() => {
    router.prefetch("/dashboard");
  }, [router]);

  // Redirect immediately whenever authenticated, with a hard-navigation fallback
  useEffect(() => {
    if (!user) return;
    if (typeof window !== "undefined" && window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    router.replace("/dashboard");

    const fallbackTimer = setTimeout(() => {
      if (typeof window !== "undefined" && window.location.pathname === "/") {
        window.location.assign("/dashboard");
      }
    }, 3500);

    return () => clearTimeout(fallbackTimer);
  }, [user, router]);

  if (user) {
    return (
      <WorkspaceLoader
        title="Welcome to IBS Studio"
        subtitle="Opening your Study Dashboard..."
      />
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
