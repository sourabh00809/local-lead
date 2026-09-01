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

export default function WorkerJobsPage() {
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<ServiceRequest[]>([]);
  const [workerId, setWorkerId] = useState<string | null>(null);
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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data: wp } = await supabase
        .from("worker_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (wp) {
        setWorkerId(wp.id);

        const { data: apps } = await supabase
          .from("job_applications")
          .select("request_id")
          .eq("worker_id", wp.id);

        setMyAppIds(new Set((apps || []).map((a: { request_id: string }) => a.request_id)));
      }

      fetchJobs();
    };

    init();
  }, [fetchJobs]);

  // Realtime subscription for new jobs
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

    return () => { supabase.removeChannel(channel); };
  }, [workerId]);

  // Filter
  const filtered = searchQuery
    ? jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          j.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : jobs;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Live Jobs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} job{filtered.length !== 1 ? "s" : ""} available
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => { setLoading(true); fetchJobs(); }}
          className="transition-all hover:scale-[1.02]"
        >
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search jobs..."
          className="h-10 pl-10"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-border/50 border-dashed">
          <CardContent className="p-10 text-center">
            <MapPin className="h-9 w-9 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-muted-foreground">No jobs available</h3>
            <p className="text-xs text-muted-foreground mt-1">Check back soon or expand your search</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((job) => {
            const applied = myAppIds.has(job.id);
            return (
              <Link key={job.id} href={`/worker/jobs/${job.id}`}>
                <Card className="border-border/50 transition-all hover:shadow-sm cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold truncate">{job.title}</h3>
                          {applied && (
                            <Badge variant="secondary" className="text-[10px] bg-green-500/10 text-green-600 shrink-0">
                              Applied
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{job.description}</p>
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
                          {job.budget_max && (
                            <span className="flex items-center gap-0.5">
                              <DollarSign className="h-3 w-3" />
                              {job.budget_min ? `$${job.budget_min}-$${job.budget_max}` : `Up to $${job.budget_max}`}
                            </span>
                          )}
                          {job.location_text && (
                            <span className="flex items-center gap-0.5">
                              <MapPin className="h-3 w-3" />
                              {job.location_text}
                            </span>
                          )}
                          <span className="flex items-center gap-0.5">
                            <Clock className="h-3 w-3" />
                            {timeAgo(new Date(job.created_at))}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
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
