"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  ArrowRightIcon,
  HomeIcon,
  LockIcon,
  LogInIcon,
  UserPlusIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { AuthModal } from "@/components/auth/AuthModal";
import { WorkspaceLoader } from "@/components/app/WorkspaceLoader";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const openAuth = (mode: "signin" | "register") => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  if (!mounted || loading) {
    return (
      <WorkspaceLoader
        title="Loading IBS Studio"
        subtitle="Preparing your Inductive Workspace..."
      />
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] relative overflow-hidden flex items-center justify-center p-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[480px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(197,160,89,0.14),transparent)]"
        />

        <div className="max-w-md w-full relative z-10 surface-elevated bg-white border border-black/10 rounded-3xl p-6 sm:p-8 text-center">
          <div className="relative w-14 h-14 mx-auto mb-4">
            <Image
              src="/images/logo.png"
              alt="IBS Studio"
              fill
              className="object-contain"
            />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/40 text-xs font-semibold text-[#855E1B] mb-3">
            <LockIcon className="w-3.5 h-3.5 text-[#9E7324]" />
            <span>Protected Study Portal</span>
          </div>

          <h2 className="text-2xl font-bold text-[#0F2042] mb-2">
            Sign In to Access Studio
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mb-6">
            Access your personal exegetical notebook, original Greek/Hebrew Strong&apos;s lexicons, and the 5-stage inductive study flow.
          </p>

          <div className="space-y-3">
            <Button
              variant="primary"
              size="md"
              fullWidth
              hasTrailingIcon
              onClick={() => openAuth("signin")}
            >
              <LogInIcon className="w-4 h-4" />
              <span>Sign In with Email / Google</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Button>

            <Button
              variant="outline"
              size="md"
              fullWidth
              onClick={() => openAuth("register")}
            >
              <UserPlusIcon className="w-4 h-4" />
              <span>Create Account</span>
            </Button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#1C1E26] pt-2 transition-colors duration-150"
            >
              <HomeIcon className="w-3.5 h-3.5" />
              <span>Return to Landing Page</span>
            </Link>
          </div>
        </div>

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          initialMode={authMode}
        />
      </div>
    );
  }

  return <>{children}</>;
}
