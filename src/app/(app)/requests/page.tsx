"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, MapPin, Clock, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/time";
import type { ServiceRequest } from "@/types";

const statusMeta: Record<string, { label: string; style: string }> = {
  open: { label: "Posted", style: "bg-[#ECEFE7] text-[#183D32]" },
  assigned: { label: "Accepted", style: "bg-[#C58A48]/15 text-[#8A5A22]" },
  in_progress: { label: "In progress", style: "bg-[#D98B55]/20 text-[#9A4E1F]" },
  completed: { label: "Completed", style: "bg-[#477B55]/15 text-[#183D32]" },
  cancelled: { label: "Cancelled", style: "bg-[#DFE3DA]/60 text-[#69736B]" },
};

export default function RequestsPage() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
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

      const { data: profile } = await supabase
        .from("customer_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!profile) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("service_requests")
        .select("*")
        .eq("customer_id", profile.id)
        .order("created_at", { ascending: false });

      setRequests((data as ServiceRequest[]) || []);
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

  const filtered = requests.filter((r) => {
    if (filter === "active")
      return r.status === "open" || r.status === "assigned" || r.status === "in_progress";
    if (filter === "completed") return r.status === "completed";
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#252923] dark:text-[#F5F2EA]">
            My Jobs
          </h1>
          <p className="mt-1 text-sm text-[#69736B]">
            Track applications, active bookings, and completed work
          </p>
        </div>
        <Link href="/request">
          <Button className="h-10 rounded-full bg-[#183D32] px-5 text-[#F5F2EA] hover:bg-[#426B55]">
            <PlusCircle className="mr-1.5 h-4 w-4" />
            New Job
          </Button>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex rounded-full bg-[#ECEFE7] p-1">
        {(
          [
            ["all", "All"],
            ["active", "Active"],
            ["completed", "Completed"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
              filter === key
                ? "bg-[#183D32] text-[#F5F2EA]"
                : "text-[#69736B] hover:text-[#252923]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed border-[#DFE3DA] bg-white/60 shadow-none">
          <CardContent className="p-10 text-center">
            <PlusCircle className="mx-auto mb-3 h-9 w-9 text-[#A9B9A5]" />
            <h3 className="text-sm font-semibold text-[#252923]">No jobs in this view</h3>
            <p className="mt-1 text-xs text-[#69736B]">
              Post a new job to connect with skilled neighbours nearby
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((req) => {
            const meta = statusMeta[req.status] || statusMeta.open;
            return (
              <Link key={req.id} href={`/requests/${req.id}`} className="block">
                <Card className="border-[#DFE3DA] bg-white shadow-none transition-all hover:border-[#426B55]">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm sm:text-base font-semibold text-[#252923]">
                            {req.title}
                          </h3>
                          <Badge
                            variant="secondary"
                            className={`text-[11px] font-medium ${meta.style}`}
                          >
                            {meta.label}
                          </Badge>
                        </div>
                        <p className="mt-1 line-clamp-1 text-xs text-[#69736B]">
                          {req.description}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#69736B]">
                          {req.location_text && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-[#426B55]" />
                              {req.location_text}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {timeAgo(new Date(req.created_at))}
                          </span>
                          {req.budget_min != null && (
                            <span className="font-medium text-[#252923]">
                              ${req.budget_min}
                              {req.budget_max ? `–$${req.budget_max}` : ""}
                            </span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#69736B]" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
