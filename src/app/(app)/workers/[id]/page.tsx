"use client";

import { useState, useEffect, useRef, use } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Star, MapPin, Award, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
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
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Worker not found</p>
        <Link href="/workers" className="text-primary text-sm mt-2 inline-block">Back to workers</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href="/workers" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back to workers
      </Link>

      <Card className="border-border/50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <span className="text-2xl font-bold text-primary">{worker.full_name.charAt(0)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold">{worker.full_name}</h1>
              <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                  {worker.avg_rating.toFixed(1)} ({worker.total_reviews})
                </span>
                <span>${worker.hourly_rate}/hr</span>
                {worker.is_verified && (
                  <Badge variant="secondary" className="text-[10px] bg-green-500/10 text-green-600">
                    <CheckCircle2 className="h-3 w-3 mr-0.5" /> Verified
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-4 mt-3 text-xs">
                <div className="text-center">
                  <p className="font-bold text-lg">{worker.total_jobs_completed}</p>
                  <p className="text-muted-foreground">Jobs done</p>
                </div>
                <div className="text-center">
                  <p className="font-bold text-lg">{worker.completion_rate.toFixed(0)}%</p>
                  <p className="text-muted-foreground">Completion</p>
                </div>
              </div>
            </div>
          </div>

          {worker.bio && (
            <>
              <Separator className="my-4" />
              <p className="text-sm text-muted-foreground">{worker.bio}</p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      {skills.length > 0 && (
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Award className="h-4 w-4" />
              Skills
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge key={skill.id} variant="secondary" className="text-xs">
                  {skill.skill_name}
                  {skill.years_experience > 0 && ` (${skill.years_experience}y)`}
                  {skill.is_verified && (
                    <CheckCircle2 className="h-3 w-3 ml-1 text-green-500" />
                  )}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Star className="h-4 w-4" />
              Reviews
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-3">
            {reviews.map((review) => (
              <div key={review.id} className="border-b border-border/50 pb-3 last:border-0 last:pb-0">
                <div className="flex items-center gap-1 mb-1">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 text-amber-500 fill-amber-500" />
                  ))}
                </div>
                <p className="text-sm">{review.review_text}</p>
                <p className="text-xs text-muted-foreground mt-1">{review.customer_name}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="flex gap-3">
        <Link href={`/request?worker=${worker.id}`} className="flex-1">
          <Button className="w-full">Hire {worker.full_name.split(" ")[0]}</Button>
        </Link>
      </div>
    </div>
  );
}
