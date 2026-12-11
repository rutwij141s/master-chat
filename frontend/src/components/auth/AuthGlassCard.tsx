"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, User, AlertCircle, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";

interface AuthGlassCardProps {
  initialMode?: "login" | "register";
}

export const AuthGlassCard: React.FC<AuthGlassCardProps> = ({
  initialMode = "login",
}) => {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(initialMode === "register");

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Register form state
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerLoading, setRegisterLoading] = useState(false);

  useEffect(() => {
    setIsSignUp(initialMode === "register");
  }, [initialMode]);

  const switchMode = (signUp: boolean) => {
    setIsSignUp(signUp);
    setLoginError(null);
    setRegisterError(null);
    if (typeof window !== "undefined") {
      const newUrl = signUp ? "/register" : "/login";
      window.history.replaceState(null, "", newUrl);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      await api.login(loginEmail, loginPassword);
      router.push("/");
    } catch (err: any) {
      setLoginError(err.message || "Failed to sign in. Please verify your credentials.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError(null);
    setRegisterLoading(true);

    if (registerPassword.length < 8) {
      setRegisterError("Password must be at least 8 characters long.");
      setRegisterLoading(false);
      return;
    }

    try {
      await api.register(registerEmail, registerPassword, registerName);
      router.push("/");
    } catch (err: any) {
      setRegisterError(err.message || "Failed to create account. Please try again.");
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <div className="relative z-10 w-full flex items-center justify-center p-2 sm:p-4">
      {/* Sliding Soft UI / Neumorphic Card Container */}
      <div
        className={`auth-glass-container ${isSignUp ? "panel-active" : ""}`}
        id="authWrapper"
      >
        {/* =========================================================
            1. CREATE ACCOUNT FORM (Left box, slides right on active)
            ========================================================= */}
        <div className="auth-form-box register-form-box">
          <form
            onSubmit={handleRegisterSubmit}
            className="w-full h-full flex flex-col items-center justify-center px-6 sm:px-12 py-8 text-center bg-neu-base"
          >
            {/* Top Logo Badge */}
            <div className="mb-2 flex items-center gap-2 rounded-full border border-white/60 px-3 py-1 bg-neu-base shadow-neu-sm">
              <img
                src="/logo.png"
                alt="MasterChat Logo"
                className="w-5 h-5 object-contain"
              />
              <span className="font-bold text-xs tracking-tight text-slate-700">
                MasterChat AI
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800 mt-2">
              Create Account
            </h1>
            <p className="text-xs font-medium text-slate-500 mt-1 mb-5">
              Enter your details to get started
            </p>

            {/* Social Authentication */}
            <div className="flex items-center justify-center gap-3 mb-4 w-full max-w-[320px]">
              <button
                type="button"
                aria-label="Google Sign In"
                className="flex-1 py-2.5 rounded-xl border border-white/60 bg-neu-base text-slate-700 hover:text-slate-900 font-semibold text-xs flex items-center justify-center gap-2 shadow-neu-sm hover:shadow-neu active:shadow-neu-inset-sm transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12.24 10.285V13.8h6.887C18.2 16.16 15.64 18.5 12.24 18.5c-3.59 0-6.5-2.91-6.5-6.5s2.91-6.5 6.5-6.5c1.63 0 3.12.6 4.27 1.59l2.7-2.7C17.58 2.87 15.09 2 12.24 2 6.7 2 2.2 6.5 2.2 12s4.5 10 10.04 10c9.24 0 10.32-8.6 9.6-11.715H12.24z" />
                </svg>
                <span>Google</span>
              </button>
              <button
                type="button"
                aria-label="GitHub Sign In"
                className="flex-1 py-2.5 rounded-xl border border-white/60 bg-neu-base text-slate-700 hover:text-slate-900 font-semibold text-xs flex items-center justify-center gap-2 shadow-neu-sm hover:shadow-neu active:shadow-neu-inset-sm transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                <span>GitHub</span>
              </button>
            </div>

            <span className="text-[11px] font-medium text-slate-400 mb-3">
              or continue with email
            </span>

            {/* Error Message */}
            {registerError && (
              <div className="w-full max-w-[320px] flex items-center gap-2 p-2.5 rounded-xl bg-rose-500/10 text-rose-700 text-xs font-medium mb-3 shadow-neu-inset-sm">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span className="text-left">{registerError}</span>
              </div>
            )}

            {/* Input: Full Name */}
            <div className="w-full max-w-[320px] relative mb-3">
              <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                required
                value={registerName}
                onChange={(e) => setRegisterName(e.target.value)}
                placeholder="Full Name"
                className="w-full pl-10 pr-3 py-2.5 text-xs font-medium border border-white/40 bg-neu-base text-slate-800 placeholder:text-slate-400 shadow-neu-inset-sm focus:outline-none focus:ring-2 focus:ring-neu-accent/30 transition-all rounded-xl"
              />
            </div>

            {/* Input: Email */}
            <div className="w-full max-w-[320px] relative mb-3">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="email"
                required
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-10 pr-3 py-2.5 text-xs font-medium border border-white/40 bg-neu-base text-slate-800 placeholder:text-slate-400 shadow-neu-inset-sm focus:outline-none focus:ring-2 focus:ring-neu-accent/30 transition-all rounded-xl"
              />
            </div>

            {/* Input: Password */}
            <div className="w-full max-w-[320px] relative mb-4">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="password"
                required
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                placeholder="Password (min 8 chars)"
                className="w-full pl-10 pr-3 py-2.5 text-xs font-medium border border-white/40 bg-neu-base text-slate-800 placeholder:text-slate-400 shadow-neu-inset-sm focus:outline-none focus:ring-2 focus:ring-neu-accent/30 transition-all rounded-xl"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={registerLoading}
              className="w-full max-w-[320px] py-2.5 px-6 font-semibold text-xs text-white bg-neu-accent hover:opacity-95 shadow-neu-sm hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 rounded-xl cursor-pointer"
            >
              <span>{registerLoading ? "Registering..." : "Create Account"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Mobile Switch Link */}
            <div className="mobile-switch mt-5 text-xs font-medium">
              <p className="text-slate-500">Already have an account?</p>
              <button
                type="button"
                onClick={() => switchMode(false)}
                className="mt-2 px-4 py-1.5 rounded-xl border border-white/60 bg-neu-base text-neu-accent font-semibold shadow-neu-sm"
              >
                Switch to Sign In
              </button>
            </div>
          </form>
        </div>

        {/* =========================================================
            2. SIGN IN FORM (Left box default, slides right behind)
            ========================================================= */}
        <div className="auth-form-box login-form-box">
          <form
            onSubmit={handleLoginSubmit}
            className="w-full h-full flex flex-col items-center justify-center px-6 sm:px-12 py-8 text-center bg-neu-base"
          >
            {/* Top Logo Badge */}
            <div className="mb-2 flex items-center gap-2 rounded-full border border-white/60 px-3 py-1 bg-neu-base shadow-neu-sm">
              <img
                src="/logo.png"
                alt="MasterChat Logo"
                className="w-5 h-5 object-contain"
              />
              <span className="font-bold text-xs tracking-tight text-slate-700">
                MasterChat AI
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800 mt-2">
              Sign In
            </h1>
            <p className="text-xs font-medium text-slate-500 mt-1 mb-5">
              Welcome back to your workspace
            </p>

            {/* Social Authentication */}
            <div className="flex items-center justify-center gap-3 mb-4 w-full max-w-[320px]">
              <button
                type="button"
                aria-label="Google Sign In"
                className="flex-1 py-2.5 rounded-xl border border-white/60 bg-neu-base text-slate-700 hover:text-slate-900 font-semibold text-xs flex items-center justify-center gap-2 shadow-neu-sm hover:shadow-neu active:shadow-neu-inset-sm transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12.24 10.285V13.8h6.887C18.2 16.16 15.64 18.5 12.24 18.5c-3.59 0-6.5-2.91-6.5-6.5s2.91-6.5 6.5-6.5c1.63 0 3.12.6 4.27 1.59l2.7-2.7C17.58 2.87 15.09 2 12.24 2 6.7 2 2.2 6.5 2.2 12s4.5 10 10.04 10c9.24 0 10.32-8.6 9.6-11.715H12.24z" />
                </svg>
                <span>Google</span>
              </button>
              <button
                type="button"
                aria-label="GitHub Sign In"
                className="flex-1 py-2.5 rounded-xl border border-white/60 bg-neu-base text-slate-700 hover:text-slate-900 font-semibold text-xs flex items-center justify-center gap-2 shadow-neu-sm hover:shadow-neu active:shadow-neu-inset-sm transition-all cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                <span>GitHub</span>
              </button>
            </div>

            <span className="text-[11px] font-medium text-slate-400 mb-3">
              or sign in with credentials
            </span>

            {/* Error Message */}
            {loginError && (
              <div className="w-full max-w-[320px] flex items-center gap-2 p-2.5 rounded-xl bg-rose-500/10 text-rose-700 text-xs font-medium mb-3 shadow-neu-inset-sm">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span className="text-left">{loginError}</span>
              </div>
            )}

            {/* Input: Email */}
            <div className="w-full max-w-[320px] relative mb-3">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-10 pr-3 py-2.5 text-xs font-medium border border-white/40 bg-neu-base text-slate-800 placeholder:text-slate-400 shadow-neu-inset-sm focus:outline-none focus:ring-2 focus:ring-neu-accent/30 transition-all rounded-xl"
              />
            </div>

            {/* Input: Password */}
            <div className="w-full max-w-[320px] relative mb-2.5">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-10 pr-3 py-2.5 text-xs font-medium border border-white/40 bg-neu-base text-slate-800 placeholder:text-slate-400 shadow-neu-inset-sm focus:outline-none focus:ring-2 focus:ring-neu-accent/30 transition-all rounded-xl"
              />
            </div>

            {/* Demo Hint */}
            <div className="w-full max-w-[320px] text-left my-1">
              <span className="text-[10px] font-medium text-slate-500 bg-neu-base px-2.5 py-1 rounded-full shadow-neu-inset-sm inline-block">
                Demo: demo@masterchat.ai / Password123!
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full max-w-[320px] mt-3 py-2.5 px-6 font-semibold text-xs text-white bg-neu-accent hover:opacity-95 shadow-neu-sm hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 rounded-xl cursor-pointer"
            >
              <span>{loginLoading ? "Signing in..." : "Sign In"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Mobile Switch Link */}
            <div className="mobile-switch mt-5 text-xs font-medium">
              <p className="text-slate-500">Don&apos;t have an account?</p>
              <button
                type="button"
                onClick={() => switchMode(true)}
                className="mt-2 px-4 py-1.5 rounded-xl border border-white/60 bg-neu-base text-neu-accent font-semibold shadow-neu-sm"
              >
                Switch to Sign Up
              </button>
            </div>
          </form>
        </div>

        {/* =========================================================
            3. SLIDING SOFT UI OVERLAY PANEL
            ========================================================= */}
        <div className="slide-panel-wrapper">
          <div className="slide-panel">
            {/* Left Content */}
            <div className="panel-content panel-content-left">
              <div className="w-16 h-16 rounded-2xl bg-white/95 p-2.5 shadow-lg mb-4">
                <img
                  src="/logo.png"
                  alt="MasterChat"
                  className="w-full h-full object-contain"
                />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
                Welcome Back!
              </h2>
              <p className="text-xs sm:text-sm font-medium text-white/85 leading-relaxed max-w-[280px] mb-6">
                Sign in to continue your multi-model AI conversations and RAG workflows.
              </p>
              <button
                type="button"
                onClick={() => switchMode(false)}
                className="px-6 py-2.5 border border-white/60 bg-white/15 backdrop-blur-sm text-white font-semibold text-xs sm:text-sm rounded-xl hover:bg-white/25 transition-all cursor-pointer"
              >
                Sign In Now
              </button>
            </div>

            {/* Right Content */}
            <div className="panel-content panel-content-right">
              <div className="w-16 h-16 rounded-2xl bg-white/95 p-2.5 shadow-lg mb-4">
                <img
                  src="/logo.png"
                  alt="MasterChat"
                  className="w-full h-full object-contain"
                />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
                Hello, Explorer!
              </h2>
              <p className="text-xs sm:text-sm font-medium text-white/85 leading-relaxed max-w-[280px] mb-6">
                Create an account with multi-model debate, document RAG, and intelligent tool agents.
              </p>
              <button
                type="button"
                onClick={() => switchMode(true)}
                className="px-6 py-2.5 border border-white/60 bg-white/15 backdrop-blur-sm text-white font-semibold text-xs sm:text-sm rounded-xl hover:bg-white/25 transition-all cursor-pointer"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const BrutalAuthCard = AuthGlassCard;
