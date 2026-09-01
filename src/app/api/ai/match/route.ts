import { NextResponse } from "next/server";
import { matchWorkersToJob } from "@/lib/ai";
import { createAdminClient } from "@/lib/supabase/admin";
import type { WorkerMatchInput, AvailableWorkerForMatch } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { lat, lng, radius = 15, skill, budget_min, budget_max, title, description } = body;

    if (!lat || !lng) {
      return NextResponse.json({ error: "Location is required" }, { status: 400 });
    }

    const supabase = createAdminClient();

    const { data: workers } = await supabase.rpc("nearby_workers", {
      p_lat: lat,
      p_lng: lng,
      p_radius_miles: radius,
      p_skill: skill || null,
      p_limit: 30,
    });

    if (!workers || workers.length === 0) {
      return NextResponse.json({
        matches: [],
        best_match_worker_id: null,
        confidence: 0,
        alternatives_count: 0,
      });
    }

    // Get skills for each worker
    const workerIds = workers.map((w: any) => w.worker_id);
    const { data: skillsData } = await supabase
      .from("worker_skills")
      .select("worker_id, skill_name")
      .in("worker_id", workerIds);

    const skillsMap: Record<string, string[]> = {};
    for (const s of (skillsData || []) as any[]) {
      if (!skillsMap[s.worker_id]) skillsMap[s.worker_id] = [];
      skillsMap[s.worker_id].push(s.skill_name);
    }

    const availableWorkers: AvailableWorkerForMatch[] = (workers as any[]).map((w: any) => ({
      worker_id: w.worker_id,
      full_name: w.full_name,
      skills: skillsMap[w.worker_id] || [],
      avg_rating: Number(w.avg_rating) || 0,
      completion_rate: Number(w.completion_rate) || 0,
      hourly_rate: Number(w.hourly_rate) || 0,
      distance_miles: Number(w.distance_miles) || 0,
      total_jobs_completed: Number(w.total_jobs_completed) || 0,
    }));

    const jobInput: WorkerMatchInput = {
      title: title || "Service Request",
      description: description || "",
      required_skills: skill ? [skill] : undefined,
      budget_min: budget_min ? Number(budget_min) : undefined,
      budget_max: budget_max ? Number(budget_max) : undefined,
      lat: Number(lat),
      lng: Number(lng),
    };

    const result = await matchWorkersToJob(jobInput, availableWorkers);

    return NextResponse.json(result);
  } catch (error) {
    console.error("[match API] Error:", error);
    return NextResponse.json(
      { error: "Matching failed", matches: [], best_match_worker_id: null, confidence: 0, alternatives_count: 0 },
      { status: 500 }
    );
  }
}
