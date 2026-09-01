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
  completed: "bg-green-500/10 text-green-600",
  cancelled: "bg-muted text-muted-foreground",
  in_progress: "bg-purple-500/10 text-purple-600",
  assigned: "bg-amber-500/10 text-amber-600",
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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data: wp } = await supabase
        .from("worker_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!wp) { setLoading(false); return; }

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
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Job History</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {jobs.length} completed job{jobs.length !== 1 ? "s" : ""}
        </p>
      </div>

      {jobs.length === 0 ? (
        <Card className="border-border/50 border-dashed">
          <CardContent className="p-10 text-center">
            <Clock className="h-9 w-9 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-muted-foreground">No completed jobs yet</h3>
            <p className="text-xs text-muted-foreground mt-1">Your completed jobs will appear here</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {jobs.map((job) => (
            <Link key={job.id} href={`/worker/jobs/${job.id}`}>
              <Card className="border-border/50 transition-all hover:shadow-sm cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold truncate">{job.title}</h3>
                        <Badge variant="secondary" className={`text-[10px] shrink-0 ${statusStyles[job.status] || ""}`}>
                          {job.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                        {job.budget_max && (
                          <span className="flex items-center gap-0.5"><DollarSign className="h-3 w-3" />${job.budget_max}</span>
                        )}
                        {job.location_text && (
                          <span className="flex items-center gap-0.5"><MapPin className="h-3 w-3" />{job.location_text}</span>
                        )}
                        <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" />{timeAgo(new Date(job.created_at))}</span>
                      </div>
                      {job.customer_review && (
                        <p className="text-xs text-muted-foreground italic mt-1 line-clamp-1">
                          &ldquo;{job.customer_review}&rdquo;
                        </p>
                      )}
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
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
