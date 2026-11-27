"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Briefcase, User, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { NaborLogo } from "@/components/NaborLogo";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "worker" | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } else {
      if (!role) {
        toast.error("Please select how you'd like to use Nabor");
        setLoading(false);
        return;
      }
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { role } },
      });
      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }
      toast.success("Check your email to confirm your account");
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      toast.error(error.message);
      setGoogleLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-[#DFE3DA] bg-white shadow-sm dark:border-white/10 dark:bg-[#182520]">
      <CardHeader className="text-center pb-4">
        <div className="mx-auto mb-3 flex justify-center">
          <NaborLogo href="" size="lg" />
        </div>
        <CardTitle className="text-xl font-bold tracking-tight text-[#252923] dark:text-[#F5F2EA]">
          {mode === "signin" ? "Welcome back, neighbour" : "Join your neighbourhood"}
        </CardTitle>
        <CardDescription className="text-[#69736B] dark:text-[#A9B9A5]">
          {mode === "signin"
            ? "Sign in to manage your jobs and requests"
            : "Find trusted help nearby or earn from your skills"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-[#ECEFE7] p-1 dark:bg-[#1F3029]">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-all ${
              mode === "signin"
                ? "bg-white text-[#183D32] shadow-xs dark:bg-[#182520] dark:text-[#F5F2EA]"
                : "text-[#69736B] hover:text-[#252923] dark:text-[#A9B9A5]"
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-all ${
              mode === "signup"
                ? "bg-white text-[#183D32] shadow-xs dark:bg-[#182520] dark:text-[#F5F2EA]"
                : "text-[#69736B] hover:text-[#252923] dark:text-[#A9B9A5]"
            }`}
          >
            Get started
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 rounded-xl border-[#DFE3DA] bg-[#F5F2EA]/40 focus-visible:ring-[#183D32]"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 rounded-xl border-[#DFE3DA] bg-[#F5F2EA]/40 focus-visible:ring-[#183D32]"
              required
              minLength={6}
            />
          </div>

          {mode === "signup" && (
            <div className="space-y-2 pt-1">
              <Label>How will you use Nabor?</Label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3.5 transition-all ${
                    role === "customer"
                      ? "border-[#183D32] bg-[#ECEFE7] dark:border-[#A9B9A5] dark:bg-[#1F3029]"
                      : "border-[#DFE3DA] hover:border-[#A9B9A5] dark:border-white/10"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      role === "customer"
                        ? "bg-[#183D32] text-[#F5F2EA]"
                        : "bg-[#ECEFE7] text-[#69736B]"
                    }`}
                  >
                    <User className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold">Find help</span>
                  <span className="text-[11px] text-[#69736B] text-center leading-tight dark:text-[#A9B9A5]">
                    Post jobs & hire nearby
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("worker")}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3.5 transition-all ${
                    role === "worker"
                      ? "border-[#183D32] bg-[#ECEFE7] dark:border-[#A9B9A5] dark:bg-[#1F3029]"
                      : "border-[#DFE3DA] hover:border-[#A9B9A5] dark:border-white/10"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      role === "worker"
                        ? "bg-[#183D32] text-[#F5F2EA]"
                        : "bg-[#ECEFE7] text-[#69736B]"
                    }`}
                  >
                    <Briefcase className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold">Earn nearby</span>
                  <span className="text-[11px] text-[#69736B] text-center leading-tight dark:text-[#A9B9A5]">
                    Offer skills locally
                  </span>
                </button>
              </div>
            </div>
          )}

          <Button
            type="submit"
            className="h-11 w-full rounded-xl bg-[#183D32] text-[#F5F2EA] hover:bg-[#426B55] transition-colors"
            size="lg"
            disabled={loading || (mode === "signup" && !role)}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === "signin" ? (
              "Log in to Nabor"
            ) : (
              "Create Nabor account"
            )}
          </Button>
        </form>

        <div className="relative my-6">
          <Separator className="bg-[#DFE3DA]" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2.5 text-xs text-[#69736B] dark:bg-[#182520] dark:text-[#A9B9A5]">
            or
          </span>
        </div>

        <Button
          variant="outline"
          className="h-11 w-full gap-2 rounded-xl border-[#DFE3DA] hover:bg-[#ECEFE7]"
          size="lg"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
        >
          {googleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
          )}
          Continue with Google
        </Button>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#69736B] dark:text-[#A9B9A5]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#477B55]" />
          Exact addresses are never shared publicly before booking.
        </p>
      </CardContent>
    </Card>
  );
}
