"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Wallet, TrendingUp, Loader2, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/time";
import type { WorkerEarning, ServiceRequest } from "@/types";

const payoutColors: Record<string, string> = {
  pending: "bg-[#C58A48]/15 text-[#8A5A22]",
  processing: "bg-[#ECEFE7] text-[#183D32]",
  completed: "bg-[#477B55]/15 text-[#183D32]",
  failed: "bg-[#B85A50]/15 text-[#B85A50]",
};

export default function EarningsPage() {
  const [loading, setLoading] = useState(true);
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
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data: wp } = await supabase
        .from("worker_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!wp) {
        setLoading(false);
        return;
      }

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
          return { ...e, job: (job as ServiceRequest) || undefined };
        })
      );

      setEarnings(earningsWithJobs);

      setTotals({
        total: earningsData.reduce((s, e) => s + Number(e.amount), 0),
        fees: earningsData.reduce((s, e) => s + Number(e.platform_fee), 0),
        net: earningsData.reduce((s, e) => s + Number(e.worker_payout), 0),
        pending: earningsData
          .filter((e) => e.payout_status === "pending")
          .reduce((s, e) => s + Number(e.worker_payout), 0),
        bonus: earningsData.reduce((s, e) => s + Number(e.bonus_amount), 0),
      });

      setLoading(false);
    };

    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#69736B]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#426B55]">
          Payouts & fees
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#252923] dark:text-[#F5F2EA]">
          Earnings
        </h1>
        <p className="mt-1 text-sm text-[#69736B]">
          Completed job payouts, platform fees, and pending balances
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#477B55]/15 text-[#477B55]">
                <DollarSign className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xl font-bold text-[#252923]">${totals.net.toFixed(0)}</p>
                <p className="text-[11px] text-[#69736B]">Net earnings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECEFE7] text-[#183D32]">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xl font-bold text-[#252923]">${totals.total.toFixed(0)}</p>
                <p className="text-[11px] text-[#69736B]">Gross total</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C58A48]/15 text-[#C58A48]">
                <Wallet className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xl font-bold text-[#252923]">${totals.pending.toFixed(0)}</p>
                <p className="text-[11px] text-[#69736B]">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D98B55]/15 text-[#D98B55]">
                <DollarSign className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xl font-bold text-[#252923]">${totals.fees.toFixed(0)}</p>
                <p className="text-[11px] text-[#69736B]">Platform fees</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-[#252923]">
            Transaction history
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          {earnings.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#69736B]">
              No completed job earnings yet
            </p>
          ) : (
            <div className="space-y-2.5">
              {earnings.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between rounded-2xl border border-[#DFE3DA] bg-[#F5F2EA]/40 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-[#252923]">
                        {e.job?.title || `Job #${e.request_id.slice(0, 8)}`}
                      </p>
                      <Badge
                        className={`text-[10px] capitalize ${payoutColors[e.payout_status] || ""}`}
                      >
                        {e.payout_status}
                      </Badge>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#69736B]">
                      <span>Gross: ${Number(e.amount).toFixed(2)}</span>
                      <span>Fee: ${Number(e.platform_fee).toFixed(2)}</span>
                      {e.bonus_amount > 0 && (
                        <span>Bonus: +${Number(e.bonus_amount).toFixed(2)}</span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {timeAgo(new Date(e.created_at))}
                      </span>
                    </div>
                  </div>
                  <div className="ml-4 shrink-0 text-right">
                    <p className="text-sm font-bold text-[#477B55]">
                      +${Number(e.worker_payout).toFixed(2)}
                    </p>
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
