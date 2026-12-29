"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { Button, Input, Label } from "@/components/admin/ui/primitives";
import { useToast } from "@/components/admin/ui/ToastProvider";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed. Please check your credentials.");
        return;
      }
      toast(`Welcome back, ${data.user.name}!`, "success");
      const next = searchParams.get("next");
      router.push(next && next.startsWith("/admin") ? next : "/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-7 space-y-5" noValidate>
      <div>
        <Label htmlFor="admin-email">Email Address</Label>
        <div className="relative">
          <Mail className="w-4 h-4 text-[#6C5F78] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="pl-10"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="admin-password">Password</Label>
        <div className="relative">
          <Lock className="w-4 h-4 text-[#6C5F78] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="pl-10"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <Button type="submit" size="lg" disabled={submitting} className="w-full">
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Signing In...
          </>
        ) : (
          <>
            <ShieldCheck className="w-4 h-4 text-[#D9AD55]" />
            Sign In to Admin Panel
          </>
        )}
      </Button>

      <div className="text-center pt-1">
        <Link
          href="/en"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64108A] hover:text-[#3B075B]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Return to Public Website
        </Link>
      </div>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#3B075B] via-[#2b0444] to-[#1a022b] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div
        className="absolute -top-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-30 pointer-events-none"
        style={{ background: "radial-gradient(circle, #D9AD55 0%, transparent 70%)" }}
      />
      <div
        className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ background: "radial-gradient(circle, #64108A 0%, transparent 70%)" }}
      />

      <div className="relative w-full max-w-md rounded-2xl bg-white border border-[#D9AD55]/40 shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#3B075B] to-[#64108A] px-7 py-6 text-white border-b border-[#D9AD55]/40">
          <div className="flex items-center gap-3 mb-3">
            <BrandMark className="w-10 h-10" />
            <div>
              <h1 className="text-xl font-semibold tracking-[0.06em] font-sans text-white">
                Rehas Gendam
              </h1>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#D9AD55]">
                Secure Admin Suite
              </p>
            </div>
          </div>
          <p className="text-xs text-white/80">
            Sign in with your administrator, editor, or reviewer credentials.
          </p>
        </div>

        <Suspense fallback={<div className="p-8 text-center text-xs text-[#6C5F78]">Loading...</div>}>
          <AdminLoginForm />
        </Suspense>
      </div>
    </div>
  );
}
