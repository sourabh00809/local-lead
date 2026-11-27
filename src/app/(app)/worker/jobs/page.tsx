"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  MapPin,
  DollarSign,
  Clock,
  Search,
  Loader2,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/time";
import type { ServiceRequest } from "@/types";

function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function WorkerJobsPage() {
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<ServiceRequest[]>([]);
  const [workerId, setWorkerId] = useState<string | null>(null);
  const [workerLoc, setWorkerLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [myAppIds, setMyAppIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  const getSupabase = () => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  };

  const fetchJobs = useCallback(async () => {
    const supabase = getSupabase();
    const { data } = await supabase
      .from("service_requests")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false });

    setJobs((data as ServiceRequest[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const init = async () => {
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
        .select("id, current_lat, current_lng, home_lat, home_lng")
        .eq("user_id", user.id)
        .maybeSingle();

      if (wp) {
        setWorkerId(wp.id);
        const lat = wp.current_lat || wp.home_lat;
        const lng = wp.current_lng || wp.home_lng;
        if (lat && lng) {
          setWorkerLoc({ lat: Number(lat), lng: Number(lng) });
        }

        const { data: apps } = await supabase
          .from("job_applications")
          .select("request_id")
          .eq("worker_id", wp.id);

        setMyAppIds(
          new Set((apps || []).map((a: { request_id: string }) => a.request_id))
        );
      }

      fetchJobs();
    };

    init();
  }, [fetchJobs]);

  useEffect(() => {
    if (!workerId) return;
    const supabase = getSupabase();
    const channel = supabase
      .channel(`worker-jobs-${workerId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "service_requests" },
        (payload) => {
          const newJob = payload.new as ServiceRequest;
          if (newJob.status === "open") {
            setJobs((prev) => [newJob, ...prev]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [workerId]);

  const filtered = searchQuery
    ? jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          j.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : jobs;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#426B55]">
            Nearby opportunities
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#252923] dark:text-[#F5F2EA]">
            Available local jobs
          </h1>
          <p className="mt-1 text-sm text-[#69736B]">
            {filtered.length} open request{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setLoading(true);
            fetchJobs();
          }}
          className="self-start rounded-full border-[#DFE3DA] bg-white px-4 hover:bg-[#ECEFE7]"
        >
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#69736B]" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search jobs by keyword..."
          className="h-11 rounded-2xl border-[#DFE3DA] bg-white pl-10"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#69736B]" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-dashed border-[#DFE3DA] bg-white/60 shadow-none">
          <CardContent className="p-10 text-center">
            <MapPin className="mx-auto mb-3 h-9 w-9 text-[#A9B9A5]" />
            <h3 className="text-sm font-semibold text-[#252923]">No open jobs right now</h3>
            <p className="mt-1 text-xs text-[#69736B]">
              New neighbourhood requests appear here automatically.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((job) => {
            const applied = myAppIds.has(job.id);
            const approxDist =
              workerLoc && job.lat && job.lng
                ? haversineMiles(
                    workerLoc.lat,
                    workerLoc.lng,
                    Number(job.lat),
                    Number(job.lng)
                  )
                : null;

            return (
              <Link key={job.id} href={`/worker/jobs/${job.id}`} className="block">
                <Card className="border-[#DFE3DA] bg-white shadow-none transition-all hover:border-[#426B55]">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm sm:text-base font-semibold text-[#252923]">
                            {job.title}
                          </h3>
                          {applied && (
                            <Badge className="shrink-0 bg-[#477B55]/15 text-[11px] font-medium text-[#183D32]">
                              Applied
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 line-clamp-1 text-xs text-[#69736B]">
                          {job.description}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#69736B]">
                          {job.budget_max && (
                            <span className="flex items-center gap-0.5 font-medium text-[#252923]">
                              <DollarSign className="h-3.5 w-3.5 text-[#426B55]" />
                              {job.budget_min
                                ? `${job.budget_min}–$${job.budget_max}`
                                : `Up to $${job.budget_max}`}
                            </span>
                          )}
                          {approxDist != null && (
                            <span className="flex items-center gap-1 rounded-full bg-[#ECEFE7] px-2 py-0.5 text-[11px] font-medium text-[#183D32]">
                              ~{approxDist.toFixed(1)} mi away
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
