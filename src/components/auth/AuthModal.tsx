"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  X,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "signin" | "register";
}

export function AuthModal({ isOpen, onClose, initialMode = "signin" }: AuthModalProps) {
  const router = useRouter();
  const { loginWithEmail, registerWithEmail, loginWithGoogle, loginWithDemo } = useAuth();

  const [mode, setMode] = useState<"signin" | "register">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfigError, setIsConfigError] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      setIsConfigError(false);
      setSuccessMessage(null);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleDemoQuickSignIn = () => {
    loginWithDemo(fullName || "Berean Student", email || "student@ibs-studio.org");
    setSuccessMessage("Signed in successfully as Demo User!");
    setTimeout(() => {
      onClose();
      router.push("/dashboard");
    }, 800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsConfigError(false);
    setSuccessMessage(null);

    if (!email || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (mode === "register") {
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === "register") {
        await registerWithEmail(email, password, fullName);
        setSuccessMessage("Account created successfully! Welcome to IBS Studio.");
      } else {
        await loginWithEmail(email, password);
        setSuccessMessage("Welcome back! Signed in successfully.");
      }
      setTimeout(() => {
        onClose();
        router.push("/dashboard");
      }, 1000);
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      const code = firebaseErr.code || "";
      const msg = firebaseErr.message || "";

      if (code === "auth/configuration-not-found" || msg.includes("configuration-not-found")) {
        setIsConfigError(true);
        setError("Firebase Authentication provider is not yet enabled in your Firebase Console.");
      } else if (code === "auth/email-already-in-use") {
        setError("An account with this email already exists. Please switch to Sign In.");
      } else if (code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else if (
        code === "auth/user-not-found" ||
        code === "auth/wrong-password" ||
        code === "auth/invalid-credential"
      ) {
        setError("Invalid email or password. Please check your credentials and try again.");
      } else if (code === "auth/network-request-failed") {
        setError("Network error. Please check your internet connection.");
      } else {
        setError(msg || "Authentication failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsConfigError(false);
    setLoading(true);
    try {
      await loginWithGoogle();
      setSuccessMessage("Signed in with Google successfully!");
      setTimeout(() => {
        onClose();
        router.push("/dashboard");
      }, 1000);
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      const code = firebaseErr.code || "";
      const msg = firebaseErr.message || "";

      if (code === "auth/popup-closed-by-user") {
        return;
      }

      if (code === "auth/configuration-not-found" || msg.includes("configuration-not-found")) {
        setIsConfigError(true);
        setError("Google sign-in provider is not yet enabled in your Firebase Console.");
      } else if (code === "auth/unauthorized-domain") {
        setError("This domain is not authorized in Firebase Console (Authentication > Settings > Authorized domains).");
      } else {
        setError(msg || "Google sign-in failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeOut" } }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } }}
            exit={{ opacity: 0, scale: 0.99, y: -12, transition: { duration: 0.15, ease: "easeOut" } }}
            className="relative w-full max-w-md max-h-[92vh] overflow-y-auto overscroll-contain rounded-3xl surface-elevated bg-white border border-black/10 p-6 sm:p-8 z-10 text-[#161B26]"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-5 right-5 text-[#64748B] hover:text-[#0F2042] p-1.5 rounded-lg hover:bg-[#F3EFE6] transition-colors duration-150 cursor-pointer"
              aria-label="Close authentication modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="relative w-12 h-12 shrink-0 mb-3">
                <Image
                  src="/images/logo.png"
                  alt="IBS Studio Logo"
                  fill
                  className="object-contain"
                />
              </div>
              <h3 id="auth-modal-title" className="text-2xl font-bold tracking-tight text-[#0F2042]">
                {mode === "signin" ? "Welcome Back" : "Create Your Account"}
              </h3>
              <p className="text-xs text-[#475569] mt-1 max-w-xs">
                {mode === "signin"
                  ? "Sign in to access your personal inductive study notebooks & lexicons."
                  : "Begin in-depth biblical study with observation, interpretation & SPACEPETS."}
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#FAF7F2] border border-black/8 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                  setIsConfigError(false);
                  setSuccessMessage(null);
                }}
                className={`relative py-2 text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer ${
                  mode === "signin" ? "text-white" : "text-[#475569] hover:text-[#0F2042]"
                }`}
              >
                {mode === "signin" && (
                  <motion.div
                    layoutId="auth-tab-pill"
                    className="absolute inset-0 bg-[#0F2042] rounded-lg shadow-xs"
                    transition={{ type: "spring", duration: 0.4, bounce: 0 }}
                  />
                )}
                <span className="relative z-10">Sign In</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                  setIsConfigError(false);
                  setSuccessMessage(null);
                }}
                className={`relative py-2 text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer ${
                  mode === "register" ? "text-white" : "text-[#475569] hover:text-[#0F2042]"
                }`}
              >
                {mode === "register" && (
                  <motion.div
                    layoutId="auth-tab-pill"
                    className="absolute inset-0 bg-[#0F2042] rounded-lg shadow-xs"
                    transition={{ type: "spring", duration: 0.4, bounce: 0 }}
                  />
                )}
                <span className="relative z-10">Create Account</span>
              </button>
            </div>

            {/* Configuration Not Found Alert Box */}
            {isConfigError && (
              <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>Firebase Console Setup Required</span>
                </div>
                <p className="leading-relaxed text-[#475569]">
                  Firebase Authentication has not been enabled in your Firebase project yet.
                </p>
                <div className="bg-white p-2.5 rounded-xl border border-amber-200 text-[11px] space-y-1 text-[#475569]">
                  <p className="font-semibold text-[#0F2042]">How to enable in 1 minute:</p>
                  <ol className="list-decimal list-inside space-y-0.5">
                    <li>Open Firebase Console &rarr; <strong>Authentication</strong></li>
                    <li>Click <strong>&quot;Get Started&quot;</strong></li>
                    <li>In <strong>Sign-in method</strong>, enable <strong>Email/Password</strong> (and Google)</li>
                  </ol>
                  <a
                    href="https://console.firebase.google.com/project/ibs-studio/authentication"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#855E1B] hover:underline font-semibold mt-1.5"
                  >
                    <span>Open Firebase Console</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleDemoQuickSignIn}
                  className="w-full py-2 px-3 rounded-xl bg-[#0F2042] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm hover:bg-[#1A2F5A] active:scale-[0.96] transition-[background-color,transform] duration-150 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F3E5AB]" />
                  <span>Continue in Instant Demo Mode</span>
                </button>
              </div>
            )}

            {/* General Error Notification */}
            {error && !isConfigError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Success Notification */}
            {successMessage && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "register" && (
                <div>
                  <label htmlFor="auth-fullname" className="block text-xs font-medium text-[#475569] mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                    <input
                      id="auth-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Johnathan Edwards"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 focus:border-[#0F2042] focus:outline-none text-[#161B26] text-sm placeholder:text-[#64748B] transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-[#475569] mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 focus:border-[#0F2042] focus:outline-none text-[#161B26] text-sm placeholder:text-[#64748B] transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-password" className="text-xs font-medium text-[#475569]">
                    Password
                  </label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => setError("Password reset link will be sent to your email once configured.")}
                      className="text-[11px] text-[#855E1B] hover:underline font-medium cursor-pointer"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 focus:border-[#0F2042] focus:outline-none text-[#161B26] text-sm placeholder:text-[#64748B] transition-colors"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F2042] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === "register" && (
                <div>
                  <label htmlFor="auth-confirm-password" className="block text-xs font-medium text-[#475569] mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 focus:border-[#0F2042] focus:outline-none text-[#161B26] text-sm placeholder:text-[#64748B] transition-colors"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white font-semibold text-sm shadow-sm transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
              >
                <span>{loading ? "Processing..." : mode === "signin" ? "Sign In" : "Create Account"}</span>
                <ArrowRight className="w-4 h-4 text-[#F3E5AB]" />
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-black/10" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
                <span className="bg-white px-3 text-[#64748B] font-medium">or</span>
              </div>
            </div>

            {/* Google Sign In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#161B26] border border-black/12 font-medium text-xs flex items-center justify-center gap-2.5 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer mb-2.5 disabled:opacity-60"
            >
              <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Instant Demo Account */}
            <button
              type="button"
              onClick={handleDemoQuickSignIn}
              disabled={loading}
              className="w-full py-2.5 px-3 rounded-xl bg-[#FAF5E4] hover:bg-[#F3E5AB]/55 text-[#855E1B] border border-[#C5A059]/40 font-semibold text-xs flex items-center justify-center gap-1.5 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#9E7324]" />
              <span>Explore With Demo Account</span>
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
