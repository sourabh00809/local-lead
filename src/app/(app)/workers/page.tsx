"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, Search, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { geocodeAddress } from "@/lib/geo";
import type { NearbyWorker } from "@/types";

export default function WorkersPage() {
  const [loading, setLoading] = useState(true);
  const [workers, setWorkers] = useState<NearbyWorker[]>([]);
  const [searchSkill, setSearchSkill] = useState("");
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  const getSupabase = () => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  };

  const fetchWorkers = async (skill?: string) => {
    setLoading(true);
    const supabase = getSupabase();

    // Try to get user location
    const { data: { user } } = await supabase.auth.getUser();
    let lat = 34.0522;
    let lng = -118.2437;
    let radius = 15;

    if (user) {
      const { data: profile } = await supabase
        .from("customer_profiles")
        .select("default_lat, default_lng")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile?.default_lat && profile?.default_lng) {
        lat = Number(profile.default_lat);
        lng = Number(profile.default_lng);
      }
    }

    const { data } = await supabase.rpc("nearby_workers", {
      p_lat: lat,
      p_lng: lng,
      p_radius_miles: radius,
      p_skill: skill || null,
      p_limit: 30,
    });

    setWorkers((data as unknown as NearbyWorker[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchWorkers(); }, []);

  useEffect(() => {
    const timeout = setTimeout(() => fetchWorkers(searchSkill || undefined), 300);
    return () => clearTimeout(timeout);
  }, [searchSkill]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Find Workers</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Browse available workers near you
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={searchSkill}
          onChange={(e) => setSearchSkill(e.target.value)}
          placeholder="Search by skill (e.g., plumber, electrician)..."
          className="h-10 pl-10"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : workers.length === 0 ? (
        <Card className="border-border/50 border-dashed">
          <CardContent className="p-10 text-center">
            <MapPin className="h-9 w-9 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-muted-foreground">No workers found nearby</h3>
            <p className="text-xs text-muted-foreground mt-1">Try a different skill or expand your search area</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {workers.map((worker) => (
            <Link key={worker.id} href={`/workers/${worker.id}`}>
              <Card className="border-border/50 transition-all hover:shadow-sm cursor-pointer h-full">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <span className="text-sm font-bold text-primary">
                        {worker.full_name.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold truncate">{worker.full_name}</h3>
                        {worker.skill_match && (
                          <Badge variant="secondary" className="text-[10px] bg-green-500/10 text-green-600 shrink-0">
                            Match
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-0.5">
                          <Star className="h-3 w-3 text-amber-500" />
                          {worker.avg_rating.toFixed(1)}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <MapPin className="h-3 w-3" />
                          {worker.distance_miles.toFixed(1)} mi
                        </span>
                        <span>{worker.total_jobs_completed} jobs</span>
                      </div>
                      <p className="text-xs font-semibold mt-1">
                        ${worker.hourly_rate}/hr
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground mt-1" />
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
