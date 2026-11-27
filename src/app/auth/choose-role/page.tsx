"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Briefcase, User, Loader2, ArrowRight } from "lucide-react";
import { NaborLogo } from "@/components/NaborLogo";

export default function ChooseRolePage() {
  const router = useRouter();
  const [role, setRole] = useState<"customer" | "worker" | null>(null);
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!role) return;
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ data: { role } });

    if (error) {
      setLoading(false);
      return;
    }

    router.push(role === "worker" ? "/worker/dashboard" : "/dashboard");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F2EA] p-4 dark:bg-[#121C18]">
      <div className="mb-6">
        <NaborLogo href="/" size="lg" />
      </div>
      <Card className="w-full max-w-md border-[#DFE3DA] bg-white shadow-sm dark:border-white/10 dark:bg-[#182520]">
        <CardHeader className="pb-4 text-center">
          <CardTitle className="text-xl font-bold">Choose your role</CardTitle>
          <p className="text-sm text-[#69736B] mt-1 dark:text-[#A9B9A5]">
            How do you want to use Nabor?
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-5 transition-all ${
                role === "customer"
                  ? "border-[#183D32] bg-[#ECEFE7] dark:border-[#A9B9A5] dark:bg-[#1F3029]"
                  : "border-[#DFE3DA] hover:border-[#A9B9A5] dark:border-white/10"
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${
                  role === "customer"
                    ? "bg-[#183D32] text-[#F5F2EA]"
                    : "bg-[#ECEFE7] text-[#69736B]"
                }`}
              >
                <User className="h-5 w-5" />
              </div>
              <span className="text-sm font-semibold">Customer</span>
              <span className="text-[11px] text-[#69736B] text-center leading-tight dark:text-[#A9B9A5]">
                Find trusted help nearby
              </span>
            </button>
            <button
              type="button"
              onClick={() => setRole("worker")}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-5 transition-all ${
                role === "worker"
                  ? "border-[#183D32] bg-[#ECEFE7] dark:border-[#A9B9A5] dark:bg-[#1F3029]"
                  : "border-[#DFE3DA] hover:border-[#A9B9A5] dark:border-white/10"
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${
                  role === "worker"
                    ? "bg-[#183D32] text-[#F5F2EA]"
                    : "bg-[#ECEFE7] text-[#69736B]"
                }`}
              >
                <Briefcase className="h-5 w-5" />
              </div>
              <span className="text-sm font-semibold">Worker</span>
              <span className="text-[11px] text-[#69736B] text-center leading-tight dark:text-[#A9B9A5]">
                Earn from local jobs
              </span>
            </button>
          </div>
          <Button
            className="h-11 w-full rounded-xl bg-[#183D32] text-[#F5F2EA] hover:bg-[#426B55]"
            size="lg"
            disabled={!role || loading}
            onClick={handleContinue}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Continue to Nabor
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
