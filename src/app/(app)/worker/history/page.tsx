"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, DollarSign, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/time";
import type { ServiceRequest } from "@/types";

const statusStyles: Record<string, string> = {
  completed: "bg-[#477B55]/15 text-[#183D32]",
  cancelled: "bg-[#DFE3DA]/60 text-[#69736B]",
  in_progress: "bg-[#D98B55]/20 text-[#9A4E1F]",
  assigned: "bg-[#C58A48]/15 text-[#8A5A22]",
};

export default function HistoryPage() {
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<ServiceRequest[]>([]);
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

      const { data } = await supabase
        .from("service_requests")
        .select("*")
        .eq("assigned_worker_id", wp.id)
        .in("status", ["completed", "cancelled"])
        .order("created_at", { ascending: false });

      setJobs((data as ServiceRequest[]) || []);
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
          Past work
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#252923] dark:text-[#F5F2EA]">
          Job history
        </h1>
        <p className="mt-1 text-sm text-[#69736B]">
          {jobs.length} past job{jobs.length !== 1 ? "s" : ""}
        </p>
      </div>

      {jobs.length === 0 ? (
        <Card className="border-dashed border-[#DFE3DA] bg-white/60 shadow-none">
          <CardContent className="p-10 text-center">
            <Clock className="mx-auto mb-3 h-9 w-9 text-[#A9B9A5]" />
            <h3 className="text-sm font-semibold text-[#252923]">No completed jobs yet</h3>
            <p className="mt-1 text-xs text-[#69736B]">
              Your completed neighbourhood jobs and customer reviews will appear here
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {jobs.map((job) => (
            <Link key={job.id} href={`/worker/jobs/${job.id}`} className="block">
              <Card className="border-[#DFE3DA] bg-white shadow-none transition-all hover:border-[#426B55]">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm sm:text-base font-semibold text-[#252923]">
                          {job.title}
                        </h3>
                        <Badge
                          className={`text-[11px] capitalize ${statusStyles[job.status] || ""}`}
                        >
                          {job.status}
                        </Badge>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#69736B]">
                        {job.budget_max && (
                          <span className="flex items-center gap-0.5 font-medium text-[#252923]">
                            <DollarSign className="h-3.5 w-3.5 text-[#426B55]" />$
                            {job.final_price || job.budget_max}
                          </span>
                        )}
                        {job.location_text && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-[#426B55]" />
                            {job.location_text}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {timeAgo(new Date(job.created_at))}
                        </span>
                      </div>
                      {job.customer_review && (
                        <p className="mt-2 line-clamp-1 text-xs italic text-[#69736B]">
                          &ldquo;{job.customer_review}&rdquo;
                        </p>
                      )}
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#69736B]" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
