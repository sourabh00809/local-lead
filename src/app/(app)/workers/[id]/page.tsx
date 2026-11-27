"use client";

import { useState, useEffect, use } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Star,
  Award,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { TrustSignals } from "@/components/TrustBadge";
import type { WorkerProfile, WorkerSkill, Review } from "@/types";

export default function WorkerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [loading, setLoading] = useState(true);
  const [worker, setWorker] = useState<WorkerProfile | null>(null);
  const [skills, setSkills] = useState<WorkerSkill[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();

      const { data: wp } = await supabase
        .from("worker_profiles")
        .select("*")
        .eq("id", id)
        .single();

      if (wp) {
        setWorker(wp as WorkerProfile);

        const { data: sk } = await supabase
          .from("worker_skills")
          .select("*")
          .eq("worker_id", id);

        setSkills((sk as WorkerSkill[]) || []);

        const { data: rv } = await supabase
          .from("reviews")
          .select("*")
          .eq("worker_id", id)
          .order("created_at", { ascending: false })
          .limit(10);

        setReviews((rv as Review[]) || []);
      }

      setLoading(false);
    };

    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#69736B]" />
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="py-16 text-center">
        <p className="text-[#69736B]">Worker profile not found</p>
        <Link href="/workers" className="mt-2 inline-block text-sm font-medium text-[#183D32] hover:underline">
          Back to nearby workers
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/workers"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#69736B] hover:text-[#183D32]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to nearby workers
      </Link>

      {/* Profile Header */}
      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#183D32] text-2xl font-bold text-[#F5F2EA]">
              {worker.full_name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-[#252923]">
                  {worker.full_name}
                </h1>
                <span className="rounded-full bg-[#ECEFE7] px-3 py-1 text-xs font-semibold text-[#183D32]">
                  ${worker.hourly_rate}/hr
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#69736B]">
                <span className="flex items-center gap-1 font-medium text-[#252923]">
                  <Star className="h-3.5 w-3.5 text-[#D98B55] fill-[#D98B55]" />
                  {worker.avg_rating.toFixed(1)} ({worker.total_reviews} reviews)
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#426B55]" />
                  Serves within {worker.service_radius_miles} mi
                </span>
                <span className="capitalize">Status: {worker.status}</span>
              </div>

              <TrustSignals worker={worker} />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 divide-x divide-[#DFE3DA] rounded-2xl border border-[#DFE3DA] bg-[#F5F2EA]/50 py-3.5 text-center">
            <div>
              <p className="text-lg font-bold text-[#252923]">
                {worker.total_jobs_completed}
              </p>
              <p className="text-[11px] text-[#69736B]">Completed jobs</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#252923]">
                {worker.completion_rate.toFixed(0)}%
              </p>
              <p className="text-[11px] text-[#69736B]">Completion rate</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#252923]">
                {worker.service_radius_miles} mi
              </p>
              <p className="text-[11px] text-[#69736B]">Service radius</p>
            </div>
          </div>

          {worker.bio && (
            <>
              <Separator className="my-5 bg-[#DFE3DA]" />
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#69736B]">
                  Introduction
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#252923]">
                  {worker.bio}
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-[#252923]">
            <Award className="h-4 w-4 text-[#426B55]" />
            Skills & experience
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          {skills.length === 0 ? (
            <p className="text-xs text-[#69736B]">No skills listed yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge
                  key={skill.id}
                  variant="secondary"
                  className="rounded-full bg-[#ECEFE7] px-3 py-1 text-xs font-medium text-[#252923]"
                >
                  {skill.skill_name}
                  {skill.years_experience > 0 && ` (${skill.years_experience}y)`}
                  {skill.is_verified ? (
                    <CheckCircle2 className="ml-1.5 h-3 w-3 text-[#477B55]" />
                  ) : null}
                </Badge>
              ))}
            </div>
          )}
          <p className="mt-3 text-[11px] text-[#69736B]">
            Skills without a checkmark are self-reported by the worker.
          </p>
        </CardContent>
      </Card>

      {/* Reviews */}
      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-[#252923]">
            <Star className="h-4 w-4 text-[#D98B55]" />
            Customer reviews
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          {reviews.length === 0 ? (
            <p className="text-xs text-[#69736B]">No reviews yet.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="border-b border-[#DFE3DA] pb-3.5 last:border-0 last:pb-0"
                >
                  <div className="mb-1 flex items-center gap-1">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 text-[#D98B55] fill-[#D98B55]"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#252923]">{review.review_text}</p>
                  <p className="mt-1 text-xs text-[#69736B]">
                    {review.customer_name || "Customer"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div>
        <Link href={`/request?worker=${worker.id}`} className="block">
          <Button className="h-12 w-full rounded-full bg-[#183D32] text-sm font-semibold text-[#F5F2EA] hover:bg-[#426B55]">
            Post a job for {worker.full_name.split(" ")[0]}
          </Button>
        </Link>
      </div>
    </div>
  );
}
