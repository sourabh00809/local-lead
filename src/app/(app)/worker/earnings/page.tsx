"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DollarSign, Wallet, TrendingUp, Loader2, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/time";
import type { WorkerEarning, ServiceRequest } from "@/types";

const payoutColors: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-600",
  processing: "bg-blue-500/10 text-blue-600",
  completed: "bg-green-500/10 text-green-600",
  failed: "bg-red-500/10 text-red-600",
};

export default function EarningsPage() {
  const [loading, setLoading] = useState(true);
  const [workerId, setWorkerId] = useState<string | null>(null);
  const [earnings, setEarnings] = useState<(WorkerEarning & { job?: ServiceRequest })[]>([]);
  const [totals, setTotals] = useState({ total: 0, fees: 0, net: 0, pending: 0, bonus: 0 });
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  const getSupabase = () => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  };

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data: wp } = await supabase
        .from("worker_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!wp) { setLoading(false); return; }

      setWorkerId(wp.id);

      const { data: earns } = await supabase
        .from("worker_earnings")
        .select("*")
        .eq("worker_id", wp.id)
        .order("created_at", { ascending: false });

      const earningsData = (earns as WorkerEarning[]) || [];

      const earningsWithJobs = await Promise.all(
        earningsData.map(async (e) => {
          const { data: job } = await supabase
            .from("service_requests")
            .select("title")
            .eq("id", e.request_id)
            .single();
          return { ...e, job: job as ServiceRequest || undefined };
        })
      );

      setEarnings(earningsWithJobs);

      setTotals({
        total: earningsData.reduce((s, e) => s + Number(e.amount), 0),
        fees: earningsData.reduce((s, e) => s + Number(e.platform_fee), 0),
        net: earningsData.reduce((s, e) => s + Number(e.worker_payout), 0),
        pending: earningsData.filter(e => e.payout_status === "pending").reduce((s, e) => s + Number(e.worker_payout), 0),
        bonus: earningsData.reduce((s, e) => s + Number(e.bonus_amount), 0),
      });

      setLoading(false);
    };

    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Earnings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your income and payout history</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-500/10">
                <DollarSign className="h-4 w-4 text-green-500" />
              </div>
              <div>
                <p className="text-xl font-bold">${totals.net.toFixed(0)}</p>
                <p className="text-[10px] text-muted-foreground">Net Earnings</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
                <TrendingUp className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-xl font-bold">${totals.total.toFixed(0)}</p>
                <p className="text-[10px] text-muted-foreground">Gross</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
                <Wallet className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <p className="text-xl font-bold">${totals.pending.toFixed(0)}</p>
                <p className="text-[10px] text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/10">
                <DollarSign className="h-4 w-4 text-purple-500" />
              </div>
              <div>
                <p className="text-xl font-bold">${totals.bonus.toFixed(0)}</p>
                <p className="text-[10px] text-muted-foreground">Bonuses</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Earnings History</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          {earnings.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No earnings yet</p>
          ) : (
            <div className="space-y-2">
              {earnings.map((e) => (
                <div key={e.id} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold truncate">{e.job?.title || `Job #${e.request_id.slice(0, 8)}`}</p>
                      <Badge variant="secondary" className={`text-[10px] ${payoutColors[e.payout_status] || ""}`}>
                        {e.payout_status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>Fee: ${Number(e.platform_fee).toFixed(2)}</span>
                      {e.bonus_amount > 0 && <span>Bonus: +${Number(e.bonus_amount).toFixed(2)}</span>}
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(new Date(e.created_at))}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-sm font-bold text-green-600">+${Number(e.worker_payout).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
