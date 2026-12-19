"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, KeyRound, Lock, Mail } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/ToastContext";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Password reset state
  const [resetMode, setResetMode] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetRequested, setResetRequested] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Sign in failed", "error");
        return;
      }
      await refreshUser();
      showToast(`Welcome back, ${data.user.name}!`, "success");
      router.push(data.user.role === "ADMIN" ? "/admin" : "/profile");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Failed to request reset", "error");
        return;
      }
      setResetRequested(true);
      if (data.devResetToken) {
        setResetToken(data.devResetToken);
      }
      showToast("Reset token generated.", "info");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? "Reset failed", "error");
        return;
      }
      showToast("Password updated! You can now sign in.", "success");
      setResetMode(false);
      setResetRequested(false);
      setPassword("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-surface-secondary flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-card-hover border border-slate-100">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-navy to-royal text-white shadow-glow">
            {resetMode ? <KeyRound className="h-6 w-6" /> : <Camera className="h-6 w-6" />}
          </div>
          <h1 className="font-display text-2xl font-bold text-navy">
            {resetMode ? "Reset Your Password" : "Sign In to PhotoReview"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {resetMode
              ? "Enter your email to generate a reset token."
              : "Rate photographs, write reviews, and curate favourites."}
          </p>
        </div>

        {!resetMode ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setResetMode(true)}
                className="text-xs font-medium text-royal hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-royal hover:bg-royal-hover py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : !resetRequested ? (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Account Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-royal hover:bg-royal-hover py-2.5 text-sm font-semibold text-white"
            >
              {loading ? "Generating..." : "Request Reset Token"}
            </button>
            <button
              type="button"
              onClick={() => setResetMode(false)}
              className="w-full text-xs font-medium text-slate-500 hover:text-navy"
            >
              Back to Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleConfirmReset} className="space-y-4">
            <div>
              <label
                htmlFor="reset-token"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Reset Token
              </label>
              <input
                id="reset-token"
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                New Password (min 8 characters)
              </label>
              <input
                id="new-password"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-royal hover:bg-royal-hover py-2.5 text-sm font-semibold text-white"
            >
              {loading ? "Updating..." : "Set New Password"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-slate-500">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-royal hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
