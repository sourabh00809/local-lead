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
  ArrowLeft,
  Loader2,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/time";
import { toast } from "sonner";
import type { ServiceRequest, JobApplication } from "@/types";
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false });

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

    const {
      data: { user },
    } = await supabase.auth.getUser();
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

  useEffect(() => {
    loadData();
  }, [id]);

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

    setSubmitting(false);
    if (error) {
      toast.error("Failed to submit application");
      return;
    }

    toast.success("Application sent to neighbour!");
    loadData();
  };

  const handleStatusUpdate = async (newStatus: string) => {
    const supabase = getSupabase();
    await supabase
      .from("service_requests")
      .update({
        status: newStatus,
        ...(newStatus === "completed"
          ? { completed_at: new Date().toISOString() }
          : {}),
      })
      .eq("id", id);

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

      toast.success(`Job completed! Net payout: $${workerPayout.toFixed(2)}`);
    } else {
      toast.success(`Job marked as ${newStatus.replace("_", " ")}`);
    }

    loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#69736B]" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="py-16 text-center">
        <p className="text-[#69736B]">Job not found</p>
        <Link href="/worker/jobs" className="mt-2 inline-block text-sm font-medium text-[#183D32] hover:underline">
          Back to available jobs
        </Link>
      </div>
    );
  }

  const isMyJob = workerId && job.assigned_worker_id === workerId;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/worker/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#69736B] hover:text-[#183D32]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to available jobs
      </Link>

      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-[#252923]">
              {job.title}
            </h1>
            <Badge className="bg-[#ECEFE7] text-[#183D32] capitalize">
              {job.status.replace("_", " ")}
            </Badge>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#69736B]">
            {job.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#69736B]">
            {job.budget_max && (
              <span className="flex items-center gap-1 font-medium text-[#252923]">
                <DollarSign className="h-3.5 w-3.5 text-[#426B55]" />
                {job.budget_min
                  ? `$${job.budget_min} – $${job.budget_max}`
                  : `Up to $${job.budget_max}`}
              </span>
            )}
            {job.location_text && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#426B55]" />
                {isMyJob ? job.location_text : "Neighbourhood area"}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Posted {timeAgo(new Date(job.created_at))}
            </span>
          </div>

          {!isMyJob && (
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#69736B]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#477B55]" />
              Exact residential address is revealed only after the customer accepts your application.
            </p>
          )}

          {job.lat && job.lng && (
            <div className="mt-4 overflow-hidden rounded-2xl">
              <MapView
                lat={Number(job.lat)}
                lng={Number(job.lng)}
                className="h-[200px]"
                zoom={isMyJob ? 15 : 13}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Apply section */}
      {job.status === "open" && !application && workerId && (
        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#252923]">
              Submit your application
            </h2>

            <div className="space-y-2">
              <Label htmlFor="bid">Your quote / bid (optional)</Label>
              <Input
                id="bid"
                type="number"
                min={0}
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                placeholder={job.budget_max ? `e.g., ${job.budget_max}` : "Your price"}
                className="h-11 w-44 rounded-xl border-[#DFE3DA]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cover">Note to customer (optional)</Label>
              <Textarea
                id="cover"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Share your relevant experience and when you can arrive..."
                rows={3}
                className="rounded-xl border-[#DFE3DA]"
              />
            </div>

            <Button
              onClick={handleApply}
              disabled={submitting}
              className="h-11 w-full rounded-full bg-[#183D32] text-[#F5F2EA] hover:bg-[#426B55]"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Send application"
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Already applied */}
      {application && (
        <Card className="border-[#DFE3DA] bg-[#ECEFE7]/60 shadow-none">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-[#477B55]" />
              <span className="font-semibold text-[#252923]">
                Application submitted
              </span>
              <Badge className="bg-white text-[#183D32] capitalize">
                {application.status}
              </Badge>
            </div>
            {application.bid_amount != null && (
              <p className="mt-2 text-xs text-[#69736B]">
                Your proposed quote: ${application.bid_amount}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Assigned worker actions */}
      {isMyJob && job.status === "assigned" && (
        <Button
          className="h-12 w-full rounded-full bg-[#183D32] text-[#F5F2EA] hover:bg-[#426B55]"
          onClick={() => handleStatusUpdate("in_progress")}
        >
          Start Job
        </Button>
      )}

      {isMyJob && job.status === "in_progress" && (
        <Button
          className="h-12 w-full rounded-full bg-[#477B55] text-white hover:bg-[#183D32]"
          onClick={() => handleStatusUpdate("completed")}
        >
          <CheckCircle2 className="mr-1.5 h-4 w-4" />
          Mark Job Complete
        </Button>
      )}
    </div>
  );
}
