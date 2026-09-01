"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Briefcase, User, Loader2, ArrowRight } from "lucide-react";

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
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="pb-4 text-center">
          <CardTitle className="text-xl">Choose your role</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            How do you want to use LocalLead?
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setRole("customer")}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-5 transition-all ${
                role === "customer"
                  ? "border-primary bg-primary/5"
                  : "border-border/50 hover:border-muted-foreground/30"
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${
                  role === "customer"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <User className="h-5 w-5" />
              </div>
              <span className="text-sm font-semibold">Customer</span>
              <span className="text-[10px] text-muted-foreground text-center leading-tight">
                I need a service done
              </span>
            </button>
            <button
              onClick={() => setRole("worker")}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-5 transition-all ${
                role === "worker"
                  ? "border-primary bg-primary/5"
                  : "border-border/50 hover:border-muted-foreground/30"
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${
                  role === "worker"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <Briefcase className="h-5 w-5" />
              </div>
              <span className="text-sm font-semibold">Worker</span>
              <span className="text-[10px] text-muted-foreground text-center leading-tight">
                I provide services & earn
              </span>
            </button>
          </div>
          <Button
            className="w-full"
            size="lg"
            disabled={!role || loading}
            onClick={handleContinue}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
