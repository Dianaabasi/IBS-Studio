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
    } catch (err: any) {
      const code = err.code || "";
      const msg = err.message || "";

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
    } catch (err: any) {
      const code = err.code || "";
      const msg = err.message || "";

      if (code === "auth/popup-closed-by-user") {
        // User voluntarily closed popup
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="liquid-glass relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-[#0A192F]/95 border border-[#C5A059]/30 p-5 sm:p-8 shadow-2xl z-10 text-white"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header: Logo & Branding */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="relative w-12 h-12 shrink-0 mb-3">
                <Image
                  src="/images/logo.png"
                  alt="IBS Studio Logo"
                  fill
                  className="object-contain"
                />
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-white">
                {mode === "signin" ? "Welcome Back" : "Create Your Account"}
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                {mode === "signin"
                  ? "Sign in to access your personal inductive study notebooks & lexicons."
                  : "Begin in-depth biblical study with observation, interpretation & SPACEPETS."}
              </p>
            </div>

            {/* Tab Switcher: Sign In vs Register */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                  setIsConfigError(false);
                  setSuccessMessage(null);
                }}
                className={`relative py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === "signin" ? "text-[#0A192F]" : "text-slate-400 hover:text-white"
                }`}
              >
                {mode === "signin" && (
                  <motion.div
                    layoutId="auth-tab-pill"
                    className="absolute inset-0 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] rounded-lg shadow-sm"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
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
                className={`relative py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === "register" ? "text-[#0A192F]" : "text-slate-400 hover:text-white"
                }`}
              >
                {mode === "register" && (
                  <motion.div
                    layoutId="auth-tab-pill"
                    className="absolute inset-0 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] rounded-lg shadow-sm"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">Create Account</span>
              </button>
            </div>

            {/* Configuration Not Found Alert Box */}
            {isConfigError && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs space-y-2.5"
              >
                <div className="flex items-center gap-2 font-bold text-amber-300">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>Firebase Console Setup Required</span>
                </div>
                <p className="leading-relaxed text-slate-300">
                  Firebase Authentication has not been enabled in your Firebase project yet.
                </p>
                <div className="bg-[#050B14]/70 p-2.5 rounded-xl border border-amber-500/20 text-[11px] space-y-1 text-slate-300">
                  <p className="font-semibold text-white">How to enable in 1 minute:</p>
                  <ol className="list-decimal list-inside space-y-0.5 text-slate-300">
                    <li>Open Firebase Console &rarr; <strong>Authentication</strong></li>
                    <li>Click <strong>&quot;Get Started&quot;</strong></li>
                    <li>In <strong>Sign-in method</strong>, enable <strong>Email/Password</strong> (and Google)</li>
                  </ol>
                  <a
                    href="https://console.firebase.google.com/project/ibs-studio/authentication"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#F3E5AB] hover:underline font-semibold mt-1.5"
                  >
                    <span>Open Firebase Console</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleDemoQuickSignIn}
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] font-bold text-xs flex items-center justify-center gap-1.5 shadow-md hover:brightness-110 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Continue in Instant Demo Mode</span>
                </button>
              </motion.div>
            )}

            {/* General Error Notification */}
            {error && !isConfigError && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>{error}</span>
              </motion.div>
            )}

            {/* Success Notification */}
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                <span>{successMessage}</span>
              </motion.div>
            )}

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "register" && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Johnathan Edwards"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] focus:border-[#C5A059] focus:outline-none text-white text-sm placeholder:text-slate-500 transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] focus:border-[#C5A059] focus:outline-none text-white text-sm placeholder:text-slate-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-300">Password</label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => setError("Password reset link will be sent to your email once configured.")}
                      className="text-[11px] text-[#C5A059] hover:underline cursor-pointer"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] focus:border-[#C5A059] focus:outline-none text-white text-sm placeholder:text-slate-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === "register" && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] focus:border-[#C5A059] focus:outline-none text-white text-sm placeholder:text-slate-500 transition-colors"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#E5C378] text-[#0A192F] font-bold text-sm shadow-lg shadow-[#C5A059]/20 hover:shadow-[#C5A059]/30 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <span>{loading ? "Processing..." : mode === "signin" ? "Sign In" : "Create Account"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-700/60" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
                <span className="bg-[#0A192F] px-3 text-slate-400">or</span>
              </div>
            </div>

            {/* Google Sign In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-slate-700/80 font-medium text-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer mb-2.5"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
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
              className="w-full py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-[#F3E5AB] border border-amber-500/30 font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Explore With Demo Account</span>
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
