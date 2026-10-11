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

  // If user is logged in, show clean loading state while redirecting to /dashboard
  if (user) {
    return (
      <div className="min-h-screen bg-[#050B14] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-slate-400 mt-3 font-medium">Redirecting to Study Dashboard...</span>
      </div>
    );
  }

  return (
    <main className="relative w-full min-h-[115vh] overflow-x-hidden flex flex-col items-center font-sans selection:bg-[#C5A059]/30 selection:text-white">
      {/* Immersive Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover z-[0] pointer-events-none"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260429_114316_1c7889ad-2885-410e-b493-98119fee0ddb.mp4"
      />

      {/* Atmospheric Mesh & Dark Backdrop Overlay to maintain text contrast */}
      <div className="fixed inset-0 bg-[#050B14]/80 backdrop-blur-[1.5px] z-[1] pointer-events-none ambient-mesh opacity-95" />

      {/* Main Content Layer */}
      <div className="relative z-10 w-full flex flex-col items-center">
        {/* Frosted Glass Floating Navbar */}
        <Navbar />

        {/* Hero Section with 3D Study Preview */}
        <HeroSection />

        {/* The 3 Pillars of Inductive Study */}
        <PillarsSection />

        {/* Interactive Sandbox: Philippians 1:3-6 */}
        <InteractiveStudyDemo />

        {/* SPACEPETS Application Checklist Explorer */}
        <SpacepetsExplorer />

        {/* Dual-Axis Genre & Literary Tone Showcase */}
        <GenreShowcase />

        {/* How Inductive Study Works (1-2-3) */}
        <HowItWorks />

        {/* Frequently Asked Questions */}
        <FaqSection />

        {/* Call to Action Banner */}
        <CtaBanner />

        {/* Liquid Glass Footer */}
        <Footer />
      </div>
    </main>
  );
}
