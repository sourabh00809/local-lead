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
  MapPin,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDateHeader, greeting, timeAgo } from "@/lib/time";
import { toast } from "sonner";
import type { ServiceRequest, WorkerProfile } from "@/types";

const statusMeta: Record<string, { label: string; style: string }> = {
  open: { label: "Posted", style: "bg-[#ECEFE7] text-[#183D32]" },
  assigned: { label: "Accepted", style: "bg-[#C58A48]/15 text-[#8A5A22]" },
  in_progress: { label: "In progress", style: "bg-[#D98B55]/20 text-[#9A4E1F]" },
  completed: { label: "Completed", style: "bg-[#477B55]/15 text-[#183D32]" },
};

export default function WorkerDashboard() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<WorkerProfile | null>(null);
  const [activeJobs, setActiveJobs] = useState<ServiceRequest[]>([]);
  const [weeklyEarnings, setWeeklyEarnings] = useState(0);
  const [toggling, setToggling] = useState(false);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const router = useRouter();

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

      let { data: wp } = await supabase
        .from("worker_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!wp) {
        const { data: newProfile } = await supabase
          .from("worker_profiles")
          .insert({
            user_id: user.id,
            full_name:
              user.user_metadata?.full_name ||
              user.email?.split("@")[0] ||
              "Worker",
            status: "available",
          })
          .select()
          .single();

        wp = newProfile;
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
          .select("worker_payout")
          .eq("worker_id", wp.id)
          .gte("created_at", weekAgo.toISOString());

        setWeeklyEarnings(
          ((earnings as { worker_payout: number }[]) || []).reduce(
            (sum, e) => sum + Number(e.worker_payout),
            0
          )
        );
      }

      setLoading(false);
    };

    load();
  }, [router]);

  const toggleAvailability = async () => {
    if (!profile) return;
    setToggling(true);
    const nextStatus = profile.status === "available" ? "offline" : "available";
    const supabase = getSupabase();
    const { error } = await supabase
      .from("worker_profiles")
      .update({ status: nextStatus })
      .eq("id", profile.id);

    setToggling(false);
    if (error) {
      toast.error("Could not update availability");
      return;
    }
    setProfile({ ...profile, status: nextStatus });
    toast.success(`You are now ${nextStatus}`);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-[#ECEFE7]" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="h-24 rounded-2xl bg-[#ECEFE7]" />
          <div className="h-24 rounded-2xl bg-[#ECEFE7]" />
          <div className="h-24 rounded-2xl bg-[#ECEFE7]" />
          <div className="h-24 rounded-2xl bg-[#ECEFE7]" />
        </div>
      </div>
    );
  }

  const isAvailable = profile?.status === "available";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#69736B]">
            {formatDateHeader(new Date())}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#252923] dark:text-[#F5F2EA]">
            {greeting()}
            {profile ? `, ${profile.full_name.split(" ")[0]}` : ""}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleAvailability}
            disabled={toggling}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
              isAvailable
                ? "border-[#477B55] bg-[#477B55]/15 text-[#183D32]"
                : "border-[#DFE3DA] bg-white text-[#69736B]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isAvailable ? "bg-[#477B55]" : "bg-[#69736B]"
              }`}
            />
            {isAvailable ? "Available for jobs" : "Offline"}
          </button>

          <Link href="/worker/jobs">
            <Button className="h-10 rounded-full bg-[#183D32] px-5 text-sm font-semibold text-[#F5F2EA] hover:bg-[#426B55]">
              <Briefcase className="mr-1.5 h-4 w-4" />
              Find local jobs
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECEFE7] text-[#183D32]">
                <Briefcase className="h-4 w-4" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none text-[#252923]">
                  {activeJobs.length}
                </p>
                <p className="mt-1 text-xs text-[#69736B]">Active jobs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#477B55]/12 text-[#477B55]">
                <DollarSign className="h-4 w-4" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none text-[#252923]">
                  ${weeklyEarnings.toFixed(0)}
                </p>
                <p className="mt-1 text-xs text-[#69736B]">This week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D98B55]/15 text-[#D98B55]">
                <Star className="h-4 w-4" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none text-[#252923]">
                  {profile?.avg_rating.toFixed(1) || "0.0"}
                </p>
                <p className="mt-1 text-xs text-[#69736B]">Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECEFE7] text-[#426B55]">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none text-[#252923]">
                  {profile?.total_jobs_completed || 0}
                </p>
                <p className="mt-1 text-xs text-[#69736B]">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Jobs */}
      {activeJobs.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-[#252923] dark:text-[#F5F2EA]">
            Active jobs
          </h2>
          <div className="space-y-2.5">
            {activeJobs.map((job) => {
              const meta = statusMeta[job.status] || statusMeta.open;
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
                            <Badge className={`text-[11px] font-medium ${meta.style}`}>
                              {meta.label}
                            </Badge>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#69736B]">
                            {job.budget_max && (
                              <span className="font-medium text-[#252923]">
                                ${job.budget_max}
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
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link href="/worker/jobs" className="block">
          <Card className="h-full border-[#DFE3DA] bg-white shadow-none transition-colors hover:border-[#183D32]">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#183D32] text-[#F5F2EA]">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-base font-semibold text-[#252923]">
                    Browse nearby jobs
                  </p>
                  <p className="text-xs text-[#69736B]">
                    See open neighbourhood requests
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#69736B]" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/worker/schedule" className="block">
          <Card className="h-full border-[#DFE3DA] bg-[#ECEFE7]/70 shadow-none transition-colors hover:border-[#426B55]">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#183D32] border border-[#DFE3DA]">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-base font-semibold text-[#252923]">
                    Manage working hours
                  </p>
                  <p className="text-xs text-[#69736B]">
                    Set weekly schedule & radius
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#69736B]" />
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
