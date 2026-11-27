"use client";

import { useState, useEffect, useRef, use } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  MapPin,
  Clock,
  DollarSign,
  Star,
  Loader2,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/time";
import { toast } from "sonner";
import { TrustSignals } from "@/components/TrustBadge";
import type { ServiceRequest, JobApplication, WorkerProfile } from "@/types";
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false });

const STATUS_FLOW = [
  { key: "open", label: "Posted" },
  { key: "assigned", label: "Accepted" },
  { key: "in_progress", label: "In progress" },
  { key: "completed", label: "Completed" },
  { key: "reviewed", label: "Reviewed" },
];

export default function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [applications, setApplications] = useState<
    (JobApplication & { worker?: WorkerProfile })[]
  >([]);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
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
      setRequest(reqData as ServiceRequest);

      const { data: apps } = await supabase
        .from("job_applications")
        .select("*")
        .eq("request_id", id)
        .order("created_at", { ascending: true });

      const appsWithWorkers = await Promise.all(
        ((apps as JobApplication[]) || []).map(async (app) => {
          const { data: wp } = await supabase
            .from("worker_profiles")
            .select("*")
            .eq("id", app.worker_id)
            .single();
          return { ...app, worker: (wp as WorkerProfile) || undefined };
        })
      );

      setApplications(appsWithWorkers);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleAccept = async (workerId: string, appId: string, bidAmount: number | null) => {
    const supabase = getSupabase();
    await supabase
      .from("service_requests")
      .update({
        status: "assigned",
        assigned_worker_id: workerId,
        assigned_at: new Date().toISOString(),
        ...(bidAmount ? { final_price: bidAmount } : {}),
      })
      .eq("id", id);

    await supabase
      .from("job_applications")
      .update({ status: "accepted" })
      .eq("id", appId);

    await supabase
      .from("job_applications")
      .update({ status: "rejected" })
      .eq("request_id", id)
      .neq("id", appId);

    toast.success("Worker accepted! Your booking is confirmed.");
    loadData();
  };

  const handleComplete = async () => {
    const supabase = getSupabase();
    await supabase
      .from("service_requests")
      .update({
        status: "completed",
        completed_at: new Date().toISOString(),
      })
      .eq("id", id);

    const req = request!;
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

    toast.success("Job marked as completed!");
    loadData();
  };

  const handleReview = async () => {
    if (!reviewRating || !reviewText.trim()) {
      toast.error("Please provide a rating and review");
      return;
    }
    setSubmitting(true);
    const supabase = getSupabase();

    await supabase
      .from("service_requests")
      .update({
        customer_rating: reviewRating,
        customer_review: reviewText.trim(),
      })
      .eq("id", id);

    await supabase.from("reviews").insert({
      worker_id: request!.assigned_worker_id,
      request_id: id,
      customer_name: "Customer",
      review_text: reviewText.trim(),
      rating: reviewRating,
      reviewer_type: "customer",
    });

    toast.success("Thank you! Your review has been posted.");
    setSubmitting(false);
    loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#69736B]" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="py-16 text-center">
        <p className="text-[#69736B]">Job request not found</p>
        <Link href="/requests" className="mt-2 inline-block text-sm font-medium text-[#183D32] hover:underline">
          Back to My Jobs
        </Link>
      </div>
    );
  }

  const assignedWorker = applications.find(
    (a) => a.worker_id === request.assigned_worker_id
  );
  const currentStepIdx =
    request.status === "completed" && request.customer_review
      ? 4
      : STATUS_FLOW.findIndex((s) => s.key === request.status);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/requests"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#69736B] hover:text-[#183D32]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Jobs
      </Link>

      {/* Main Job Card */}
      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-[#252923]">
                  {request.title}
                </h1>
                <Badge className="bg-[#ECEFE7] text-[#183D32] capitalize">
                  {request.status.replace("_", " ")}
                </Badge>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#69736B]">
                {request.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#69736B]">
                {request.location_text && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#426B55]" />
                    {request.location_text}
                  </span>
                )}
                {(request.final_price || request.budget_min) && (
                  <span className="flex items-center gap-1 font-medium text-[#252923]">
                    <DollarSign className="h-3.5 w-3.5 text-[#426B55]" />
                    {request.final_price
                      ? `Agreed: $${request.final_price}`
                      : `$${request.budget_min}${request.budget_max ? ` – $${request.budget_max}` : ""}`}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Posted {timeAgo(new Date(request.created_at))}
                </span>
              </div>
            </div>
          </div>

          {/* Status Progression */}
          {request.status !== "cancelled" && (
            <div className="mt-6 border-t border-[#DFE3DA] pt-5">
              <div className="grid grid-cols-5 gap-1.5">
                {STATUS_FLOW.map((step, i) => {
                  const reached = i <= currentStepIdx;
                  return (
                    <div key={step.key} className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          reached ? "bg-[#183D32]" : "bg-[#DFE3DA]"
                        }`}
                      />
                      <p
                        className={`text-[10px] sm:text-[11px] font-medium ${
                          reached ? "text-[#183D32]" : "text-[#69736B]"
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {request.lat && request.lng && (
            <div className="mt-5 overflow-hidden rounded-2xl">
              <MapView
                lat={Number(request.lat)}
                lng={Number(request.lng)}
                className="h-[190px]"
                zoom={14}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Applicants */}
      {request.status === "open" && applications.length > 0 && (
        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-[#252923]">
              Nearby applicants ({applications.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-3">
            {applications
              .filter((a) => a.status === "pending")
              .map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#DFE3DA] bg-[#F5F2EA]/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#183D32] text-sm font-bold text-[#F5F2EA]">
                        {app.worker?.full_name?.charAt(0) || "N"}
                      </div>
                      <div>
                        <Link
                          href={`/workers/${app.worker_id}`}
                          className="text-sm font-semibold text-[#252923] hover:underline"
                        >
                          {app.worker?.full_name || "Worker"}
                        </Link>
                        <p className="text-xs text-[#69736B]">
                          {app.worker?.avg_rating ? `${app.worker.avg_rating.toFixed(1)} ★ · ` : ""}
                          {app.worker?.total_jobs_completed || 0} jobs · $
                          {app.worker?.hourly_rate || 0}/hr
                        </p>
                      </div>
                    </div>
                    {app.worker && <TrustSignals worker={app.worker} compact />}
                    {app.cover_letter && (
                      <p className="text-xs text-[#69736B] italic">
                        &ldquo;{app.cover_letter}&rdquo;
                      </p>
                    )}
                    {app.bid_amount != null && (
                      <p className="text-xs font-semibold text-[#183D32]">
                        Proposed price: ${app.bid_amount}
                      </p>
                    )}
                  </div>
                  <Button
                    onClick={() => handleAccept(app.worker_id, app.id, app.bid_amount)}
                    className="rounded-full bg-[#183D32] px-5 text-[#F5F2EA] hover:bg-[#426B55]"
                  >
                    Accept & Book
                  </Button>
                </div>
              ))}
          </CardContent>
        </Card>
      )}

      {request.status === "open" && applications.length === 0 && (
        <Card className="border-dashed border-[#DFE3DA] bg-white/60 shadow-none">
          <CardContent className="p-8 text-center">
            <Clock className="mx-auto mb-2 h-7 w-7 text-[#A9B9A5]" />
            <p className="text-sm font-medium text-[#252923]">
              Waiting for nearby workers to apply
            </p>
            <p className="mt-1 text-xs text-[#69736B]">
              You can also{" "}
              <Link href="/workers" className="font-semibold text-[#183D32] underline">
                browse available workers
              </Link>{" "}
              around you.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Assigned Worker */}
      {assignedWorker && (
        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-[#252923]">
              Booked worker
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#183D32] text-sm font-bold text-[#F5F2EA]">
                    {assignedWorker.worker?.full_name?.charAt(0) || "N"}
                  </div>
                  <div>
                    <Link
                      href={`/workers/${assignedWorker.worker_id}`}
                      className="text-sm font-semibold text-[#252923] hover:underline"
                    >
                      {assignedWorker.worker?.full_name || "Worker"}
                    </Link>
                    <p className="text-xs text-[#69736B]">
                      {assignedWorker.worker?.avg_rating
                        ? `${assignedWorker.worker.avg_rating.toFixed(1)} ★ · `
                        : ""}
                      {assignedWorker.worker?.total_jobs_completed || 0} completed jobs
                    </p>
                  </div>
                </div>
                {assignedWorker.worker && (
                  <TrustSignals worker={assignedWorker.worker} compact />
                )}
              </div>
              {(request.status === "assigned" || request.status === "in_progress") && (
                <Button
                  onClick={handleComplete}
                  className="rounded-full bg-[#477B55] px-5 text-white hover:bg-[#183D32]"
                >
                  <CheckCircle2 className="mr-1.5 h-4 w-4" />
                  Mark Complete
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Review */}
      {request.status === "completed" && !request.customer_review && (
        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-[#252923]">
              Review completed work
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-4">
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-7 w-7 ${
                      star <= reviewRating
                        ? "text-[#D98B55] fill-[#D98B55]"
                        : "text-[#DFE3DA]"
                    }`}
                  />
                </button>
              ))}
            </div>
            <Textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="How did the job go? Your review helps neighbours choose."
              rows={3}
              className="rounded-xl border-[#DFE3DA]"
            />
            <Button
              onClick={handleReview}
              disabled={submitting}
              className="rounded-full bg-[#183D32] px-6 text-[#F5F2EA] hover:bg-[#426B55]"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Submit Review"
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {request.customer_review && (
        <Card className="border-[#DFE3DA] bg-[#ECEFE7]/60 shadow-none">
          <CardContent className="p-5">
            <p className="text-xs font-mono uppercase tracking-wider text-[#426B55]">
              Your review
            </p>
            <div className="mt-2 flex items-center gap-1">
              {Array.from({ length: request.customer_rating || 0 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 text-[#D98B55] fill-[#D98B55]" />
              ))}
            </div>
            <p className="mt-2 text-sm text-[#252923]">{request.customer_review}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
