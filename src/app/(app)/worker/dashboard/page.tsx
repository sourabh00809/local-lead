"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Briefcase,
  DollarSign,
  Star,
  Clock,
  ArrowRight,
  Loader2,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDateHeader, greeting, timeAgo } from "@/lib/time";
import type { ServiceRequest, WorkerProfile, WorkerEarning } from "@/types";

const statusStyles: Record<string, string> = {
  open: "bg-blue-500/10 text-blue-600",
  assigned: "bg-amber-500/10 text-amber-600",
  in_progress: "bg-purple-500/10 text-purple-600",
  completed: "bg-green-500/10 text-green-600",
};

export default function WorkerDashboard() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<WorkerProfile | null>(null);
  const [activeJobs, setActiveJobs] = useState<ServiceRequest[]>([]);
  const [recentEarnings, setRecentEarnings] = useState<WorkerEarning[]>([]);
  const [weeklyEarnings, setWeeklyEarnings] = useState(0);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const router = useRouter();

  const getSupabase = () => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  };

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      let { data: wp } = await supabase
        .from("worker_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      // Auto-create worker profile on first visit
      if (!wp) {
        const { data: newProfile } = await supabase
          .from("worker_profiles")
          .insert({
            user_id: user.id,
            full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "Worker",
            status: "available",
          })
          .select()
          .single();

        wp = newProfile;
        // Redirect to profile setup for details
        router.push("/worker/profile");
        return;
      }

      if (wp) {
        setProfile(wp as WorkerProfile);

        const { data: jobs } = await supabase
          .from("service_requests")
          .select("*")
          .eq("assigned_worker_id", wp.id)
          .in("status", ["assigned", "in_progress"])
          .order("created_at", { ascending: false });

        setActiveJobs((jobs as ServiceRequest[]) || []);

        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const { data: earnings } = await supabase
          .from("worker_earnings")
          .select("*")
          .eq("worker_id", wp.id)
          .gte("created_at", weekAgo.toISOString())
          .order("created_at", { ascending: false });

        setRecentEarnings((earnings as WorkerEarning[]) || []);
        setWeeklyEarnings(
          (earnings as WorkerEarning[] || []).reduce((sum, e) => sum + Number(e.worker_payout), 0)
        );
      }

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
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {greeting()}{profile ? `, ${profile.full_name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDateHeader(new Date())}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={profile?.status === "available" ? "default" : "secondary"} className="text-xs">
            {profile?.status || "offline"}
          </Badge>
          <Link href="/worker/jobs">
            <Button size="sm">
              <Briefcase className="mr-1.5 h-3.5 w-3.5" />
              Find Jobs
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
                <Briefcase className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none">{activeJobs.length}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Active Jobs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-500/10">
                <DollarSign className="h-4 w-4 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none">${weeklyEarnings.toFixed(0)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">This Week</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
                <Star className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none">{profile?.avg_rating.toFixed(1) || "0.0"}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/10">
                <CheckCircle2 className="h-4 w-4 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none">{profile?.total_jobs_completed || 0}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Jobs Done</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Jobs */}
      {activeJobs.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3">Active Jobs</h2>
          <div className="space-y-2">
            {activeJobs.map((job) => (
              <Link key={job.id} href={`/worker/jobs/${job.id}`}>
                <Card className="border-border/50 transition-all hover:shadow-sm cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold">{job.title}</h3>
                          <Badge variant="secondary" className={`text-[10px] shrink-0 ${statusStyles[job.status]}`}>
                            {job.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          {job.budget_max && <span>${job.budget_max}</span>}
                          {job.location_text && (
                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location_text}</span>
                          )}
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(new Date(job.created_at))}</span>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link href="/worker/jobs">
          <Card className="border-border/50 border-dashed hover:border-primary/50 transition-all cursor-pointer">
            <CardContent className="p-6 text-center">
              <Briefcase className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm font-semibold">Browse Jobs</p>
              <p className="text-xs text-muted-foreground mt-1">Find nearby work</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/worker/schedule">
          <Card className="border-border/50 border-dashed hover:border-primary/50 transition-all cursor-pointer">
            <CardContent className="p-6 text-center">
              <Clock className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm font-semibold">Set Schedule</p>
              <p className="text-xs text-muted-foreground mt-1">Manage availability</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
