"use client";

import { useState, useEffect, useRef, use } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  MapPin,
  Clock,
  DollarSign,
  User,
  Star,
  Loader2,
  ArrowLeft,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/time";
import { toast } from "sonner";
import type { ServiceRequest, JobApplication, WorkerProfile } from "@/types";
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false });

const statusStyles: Record<string, { bg: string; text: string; dot: string }> = {
  open: { bg: "bg-blue-500/10", text: "text-blue-600", dot: "bg-blue-500" },
  assigned: { bg: "bg-amber-500/10", text: "text-amber-600", dot: "bg-amber-500" },
  in_progress: { bg: "bg-purple-500/10", text: "text-purple-600", dot: "bg-purple-500" },
  completed: { bg: "bg-green-500/10", text: "text-green-600", dot: "bg-green-500" },
  cancelled: { bg: "bg-muted", text: "text-muted-foreground", dot: "bg-muted-foreground/40" },
};

export default function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [applications, setApplications] = useState<(JobApplication & { worker?: WorkerProfile })[]>([]);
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
        (apps as JobApplication[] || []).map(async (app) => {
          const { data: wp } = await supabase
            .from("worker_profiles")
            .select("*")
            .eq("id", app.worker_id)
            .single();
          return { ...app, worker: wp as WorkerProfile || undefined };
        })
      );

      setApplications(appsWithWorkers);
    }

    setLoading(false);
  };

  useEffect(() => { loadData(); }, [id]);

  const handleAccept = async (workerId: string, appId: string) => {
    const supabase = getSupabase();
    await supabase.from("service_requests").update({
      status: "assigned",
      assigned_worker_id: workerId,
      assigned_at: new Date().toISOString(),
    }).eq("id", id);

    await supabase.from("job_applications").update({
      status: "accepted",
    }).eq("id", appId);

    await supabase.from("job_applications").update({
      status: "rejected",
    }).eq("request_id", id).neq("id", appId);

    toast.success("Worker assigned!");
    loadData();
  };

  const handleComplete = async () => {
    const supabase = getSupabase();
    await supabase.from("service_requests").update({
      status: "completed",
      completed_at: new Date().toISOString(),
    }).eq("id", id);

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

    await supabase.from("service_requests").update({
      customer_rating: reviewRating,
      customer_review: reviewText.trim(),
    }).eq("id", id);

    await supabase.from("reviews").insert({
      worker_id: request!.assigned_worker_id,
      request_id: id,
      customer_name: "Customer",
      review_text: reviewText.trim(),
      rating: reviewRating,
      reviewer_type: "customer",
    });

    toast.success("Review submitted!");
    setSubmitting(false);
    loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Request not found</p>
        <Link href="/requests" className="text-primary text-sm mt-2 inline-block">Back to requests</Link>
      </div>
    );
  }

  const style = statusStyles[request.status] || statusStyles.open;
  const assignedWorker = applications.find((a) => a.worker_id === request.assigned_worker_id);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href="/requests" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back to requests
      </Link>

      <Card className="border-border/50">
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-xl font-bold">{request.title}</h1>
                <Badge variant="secondary" className={`${style.bg} ${style.text}`}>
                  {request.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{request.description}</p>

              <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-muted-foreground">
                {request.lat && request.lng && (
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{request.location_text || "Location set"}</span>
                )}
                {request.budget_min && (
                  <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />${request.budget_min}{request.budget_max ? ` - $${request.budget_max}` : ""}</span>
                )}
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />Posted {timeAgo(new Date(request.created_at))}</span>
              </div>
            </div>
          </div>

          {/* Map */}
          {request.lat && request.lng && (
            <div className="mt-4 rounded-lg overflow-hidden">
              <MapView lat={request.lat} lng={request.lng} className="h-[180px]" zoom={14} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Applicants */}
      {request.status === "open" && applications.length > 0 && (
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Applicants ({applications.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-3">
            {applications.filter(a => a.status === "pending").map((app) => (
              <div key={app.id} className="flex items-center justify-between rounded-lg border border-border/50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{app.worker?.full_name || "Worker"}</p>
                    <p className="text-xs text-muted-foreground">
                      {app.worker?.avg_rating ? `${app.worker.avg_rating} ⭐ · ` : ""}
                      {app.worker?.total_jobs_completed || 0} jobs · ${app.worker?.hourly_rate || 0}/hr
                    </p>
                    {app.bid_amount && <p className="text-xs font-medium mt-0.5">Bid: ${app.bid_amount}</p>}
                  </div>
                </div>
                <Button size="sm" onClick={() => handleAccept(app.worker_id, app.id)}>
                  Accept
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {request.status === "open" && applications.length === 0 && (
        <Card className="border-border/50 border-dashed">
          <CardContent className="p-6 text-center">
            <Clock className="h-6 w-6 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Waiting for workers to apply...</p>
          </CardContent>
        </Card>
      )}

      {/* Assigned Worker */}
      {assignedWorker && (
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Assigned Worker</CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{assignedWorker.worker?.full_name || "Worker"}</p>
                  <p className="text-xs text-muted-foreground">
                    {assignedWorker.worker?.avg_rating ? `${assignedWorker.worker.avg_rating} ⭐ · ` : ""}
                    {assignedWorker.worker?.total_jobs_completed || 0} jobs completed
                  </p>
                </div>
              </div>
              {request.status === "assigned" && (
                <Button size="sm" onClick={handleComplete}>
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                  Mark Complete
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Review */}
      {request.status === "completed" && !request.customer_review && (
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Rate this Worker</CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-3">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setReviewRating(star)} className="transition-all hover:scale-110">
                  <Star className={`h-6 w-6 ${star <= reviewRating ? "text-amber-500 fill-amber-500" : "text-muted-foreground/30"}`} />
                </button>
              ))}
            </div>
            <Textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Share your experience..." rows={3} />
            <Button size="sm" onClick={handleReview} disabled={submitting}>
              {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Submit Review"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
