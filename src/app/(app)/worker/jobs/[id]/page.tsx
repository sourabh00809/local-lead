"use client";

import { useState, useEffect, useRef, use } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MapPin,
  DollarSign,
  Clock,
  User,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/time";
import { toast } from "sonner";
import type { ServiceRequest, WorkerProfile, JobApplication } from "@/types";
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false });

const statusStyles: Record<string, { bg: string; text: string; dot: string }> = {
  open: { bg: "bg-blue-500/10", text: "text-blue-600", dot: "bg-blue-500" },
  assigned: { bg: "bg-amber-500/10", text: "text-amber-600", dot: "bg-amber-500" },
  in_progress: { bg: "bg-purple-500/10", text: "text-purple-600", dot: "bg-purple-500" },
  completed: { bg: "bg-green-500/10", text: "text-green-600", dot: "bg-green-500" },
  cancelled: { bg: "bg-muted", text: "text-muted-foreground", dot: "bg-muted-foreground/40" },
};

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState<ServiceRequest | null>(null);
  const [workerId, setWorkerId] = useState<string | null>(null);
  const [application, setApplication] = useState<JobApplication | null>(null);
  const [bidAmount, setBidAmount] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  const getSupabase = () => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  };

  const loadData = async () => {
    const supabase = getSupabase();
    const { data: reqData } = await supabase
      .from("service_requests")
      .select("*")
      .eq("id", id)
      .single();

    if (reqData) {
      setJob(reqData as ServiceRequest);
      if (reqData.budget_max) setBidAmount(String(reqData.budget_max));
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: wp } = await supabase
        .from("worker_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (wp) {
        setWorkerId(wp.id);

        const { data: app } = await supabase
          .from("job_applications")
          .select("*")
          .eq("request_id", id)
          .eq("worker_id", wp.id)
          .maybeSingle();

        if (app) setApplication(app as JobApplication);
      }
    }

    setLoading(false);
  };

  useEffect(() => { loadData(); }, [id]);

  const handleApply = async () => {
    if (!workerId || !job) return;
    setSubmitting(true);
    const supabase = getSupabase();

    const { error } = await supabase.from("job_applications").insert({
      request_id: id,
      worker_id: workerId,
      bid_amount: bidAmount ? parseFloat(bidAmount) : null,
      cover_letter: coverLetter.trim() || null,
    });

    if (error) {
      toast.error("Failed to apply");
      setSubmitting(false);
      return;
    }

    toast.success("Application submitted!");
    loadData();
  };

  const handleStatusUpdate = async (newStatus: string) => {
    const supabase = getSupabase();
    await supabase.from("service_requests").update({ status: newStatus }).eq("id", id);

    if (newStatus === "completed") {
      const req = job!;
      const amount = req.final_price || req.budget_max || 0;
      const platformFee = amount * (req.platform_fee_percent / 100);
      const workerPayout = amount - platformFee;

      await supabase.from("worker_earnings").insert({
        worker_id: req.assigned_worker_id!,
        request_id: id,
        amount,
        platform_fee: platformFee,
        worker_payout: workerPayout,
        payout_status: "pending",
      });

      toast.success(`Job completed! Earned $${workerPayout.toFixed(2)}`);
    }

    toast.success(`Job marked as ${newStatus}`);
    loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Job not found</p>
        <Link href="/worker/jobs" className="text-primary text-sm mt-2 inline-block">Back to jobs</Link>
      </div>
    );
  }

  const style = statusStyles[job.status] || statusStyles.open;
  const isMyJob = workerId && job.assigned_worker_id === workerId;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href="/worker/jobs" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back to jobs
      </Link>

      <Card className="border-border/50">
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-xl font-bold">{job.title}</h1>
                <Badge variant="secondary" className={`${style.bg} ${style.text}`}>
                  {job.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{job.description}</p>

              <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-muted-foreground">
                {job.budget_max && (
                  <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />
                    {job.budget_min ? `$${job.budget_min} - $${job.budget_max}` : `Up to $${job.budget_max}`}
                  </span>
                )}
                {job.location_text && (
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location_text}</span>
                )}
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />Posted {timeAgo(new Date(job.created_at))}</span>
              </div>
            </div>
          </div>

          {job.lat && job.lng && (
            <div className="mt-4 rounded-lg overflow-hidden">
              <MapView lat={job.lat} lng={job.lng} className="h-[200px]" zoom={14} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Apply section */}
      {job.status === "open" && !application && workerId && (
        <Card className="border-border/50">
          <CardContent className="p-6 space-y-4">
            <h2 className="text-sm font-semibold">Apply for this Job</h2>

            <div className="space-y-2">
              <Label htmlFor="bid">Your bid (optional)</Label>
              <Input
                id="bid"
                type="number"
                min={0}
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                placeholder={job.budget_max ? `e.g., ${job.budget_max}` : "Your price"}
                className="h-10 w-40"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cover">Cover letter (optional)</Label>
              <Textarea
                id="cover"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Tell the customer why you're a good fit..."
                rows={3}
              />
            </div>

            <Button
              onClick={handleApply}
              disabled={submitting}
              className="w-full"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Submit Application"
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Already applied */}
      {application && (
        <Card className="border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="font-semibold">Application submitted</span>
              <Badge variant="secondary" className="text-[10px]">{application.status}</Badge>
            </div>
            {application.bid_amount && (
              <p className="text-xs text-muted-foreground mt-2">Your bid: ${application.bid_amount}</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Assigned worker actions */}
      {isMyJob && job.status === "assigned" && (
        <Button className="w-full" onClick={() => handleStatusUpdate("in_progress")}>
          Start Job
        </Button>
      )}

      {isMyJob && job.status === "in_progress" && (
        <Button className="w-full" onClick={() => handleStatusUpdate("completed")}>
          <CheckCircle2 className="mr-1.5 h-4 w-4" />
          Mark Complete
        </Button>
      )}
    </div>
  );
}
