"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Star,
  Search,
  Loader2,
  ArrowRight,
  Navigation,
  List,
  Map as MapIcon,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { geocodeAddress } from "@/lib/geo";
import { toast } from "sonner";
import type { NearbyWorker } from "@/types";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false });

const QUICK_SKILLS = [
  "Plumbing",
  "Electrical",
  "Cleaning",
  "Handyman",
  "Painting",
  "Carpentry",
  "Gardening",
  "Moving",
];

export default function WorkersPage() {
  const [loading, setLoading] = useState(true);
  const [workers, setWorkers] = useState<NearbyWorker[]>([]);
  const [searchSkill, setSearchSkill] = useState(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("skill") || "";
    }
    return "";
  });
  const [radiusMiles, setRadiusMiles] = useState<number>(10);
  const [minRating, setMinRating] = useState<number>(0);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 34.0522,
    lng: -118.2437,
  });
  const [locationLabel, setLocationLabel] = useState("Default area");
  const [addressInput, setAddressInput] = useState("");
  const [locating, setLocating] = useState(false);

  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const getSupabase = () => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  };

  // Load saved customer coordinates on mount
  useEffect(() => {
    const loadProfileLoc = async () => {
      const supabase = getSupabase();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("customer_profiles")
          .select("default_lat, default_lng, default_address")
          .eq("user_id", user.id)
          .maybeSingle();

        if (profile?.default_lat && profile?.default_lng) {
          setCoords({
            lat: Number(profile.default_lat),
            lng: Number(profile.default_lng),
          });
          setLocationLabel(
            profile.default_address ||
              `${Number(profile.default_lat).toFixed(2)}, ${Number(profile.default_lng).toFixed(2)}`
          );
        }
      }
    };
    loadProfileLoc();
  }, []);

  const fetchWorkers = useCallback(
    async (skill?: string) => {
      setLoading(true);
      const supabase = getSupabase();

      const { data } = await supabase.rpc("nearby_workers", {
        p_lat: coords.lat,
        p_lng: coords.lng,
        p_radius_miles: radiusMiles,
        p_skill: skill || null,
        p_limit: 30,
      });

      setWorkers((data as unknown as NearbyWorker[]) || []);
      setLoading(false);
    },
    [coords.lat, coords.lng, radiusMiles]
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchWorkers(searchSkill.trim() || undefined);
    }, 250);
    return () => clearTimeout(timeout);
  }, [searchSkill, fetchWorkers]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Location is not available in this browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationLabel("Your current location");
        setLocating(false);
        toast.success("Searching near your current location");
      },
      () => {
        setLocating(false);
        toast.error("Location access denied. Enter an address below instead.");
      },
      { timeout: 8000 }
    );
  };

  const handleAddressSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressInput.trim()) return;
    setLocating(true);
    const geo = await geocodeAddress(addressInput);
    setLocating(false);
    if (geo) {
      setCoords({ lat: geo.lat, lng: geo.lng });
      setLocationLabel(geo.display_name);
      toast.success("Search area updated");
    } else {
      toast.error("Could not find that address");
    }
  };

  const filteredWorkers = workers.filter((w) =>
    minRating > 0 ? Number(w.avg_rating) >= minRating : true
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#426B55]">
            Nearby discovery
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#252923] dark:text-[#F5F2EA]">
            Find trusted people nearby
          </h1>
          <p className="mt-1 text-sm text-[#69736B]">
            Showing available, platform-reviewed workers within {radiusMiles} mi (~
            {(radiusMiles * 1.609).toFixed(1)} km) of {locationLabel}
          </p>
        </div>

        {/* Map / List toggle */}
        <div className="inline-flex self-start rounded-full border border-[#DFE3DA] bg-[#ECEFE7] p-1">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
              viewMode === "list"
                ? "bg-[#183D32] text-[#F5F2EA]"
                : "text-[#69736B] hover:text-[#252923]"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
          <button
            type="button"
            onClick={() => setViewMode("map")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
              viewMode === "map"
                ? "bg-[#183D32] text-[#F5F2EA]"
                : "text-[#69736B] hover:text-[#252923]"
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            Map
          </button>
        </div>
      </div>

      {/* Search & Location Controls */}
      <div className="rounded-2xl border border-[#DFE3DA] bg-white p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#69736B]" />
            <Input
              value={searchSkill}
              onChange={(e) => setSearchSkill(e.target.value)}
              placeholder="Filter by skill (e.g., Plumbing, Electrical)..."
              className="h-10 rounded-xl border-[#DFE3DA] pl-10"
            />
          </div>
          <form onSubmit={handleAddressSearch} className="flex gap-2">
            <Input
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              placeholder="Change neighbourhood or address..."
              className="h-10 flex-1 rounded-xl border-[#DFE3DA]"
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleUseLocation}
              disabled={locating}
              className="h-10 shrink-0 rounded-xl border-[#DFE3DA]"
              title="Use my current location"
            >
              <Navigation className="h-4 w-4 mr-1.5 text-[#183D32]" />
              Near me
            </Button>
          </form>
        </div>

        {/* Category Pills + Radius + Rating Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_SKILLS.map((skill) => {
              const active = searchSkill.toLowerCase() === skill.toLowerCase();
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => setSearchSkill(active ? "" : skill)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#183D32] text-[#F5F2EA]"
                      : "bg-[#ECEFE7] text-[#252923] hover:bg-[#DFE3DA]"
                  }`}
                >
                  {skill}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={radiusMiles}
              onChange={(e) => setRadiusMiles(Number(e.target.value))}
              aria-label="Search radius"
              className="h-8 rounded-full border border-[#DFE3DA] bg-[#F5F2EA]/60 px-3 text-xs font-medium text-[#252923]"
            >
              <option value={2}>Within 2 mi (~3.2 km)</option>
              <option value={5}>Within 5 mi (~8 km)</option>
              <option value={10}>Within 10 mi (~16 km)</option>
              <option value={15}>Within 15 mi (~24 km)</option>
            </select>

            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              aria-label="Minimum rating"
              className="h-8 rounded-full border border-[#DFE3DA] bg-[#F5F2EA]/60 px-3 text-xs font-medium text-[#252923]"
            >
              <option value={0}>Any rating</option>
              <option value={4}>4.0+ stars</option>
              <option value={4.5}>4.5+ stars</option>
            </select>
          </div>
        </div>
      </div>

      {/* Map View */}
      {viewMode === "map" && (
        <div className="overflow-hidden rounded-2xl border border-[#DFE3DA] bg-white">
          <MapView
            lat={coords.lat}
            lng={coords.lng}
            businessLat={coords.lat}
            businessLng={coords.lng}
            serviceAreaMiles={radiusMiles}
            label={`Search centre (${radiusMiles} mi radius)`}
            className="h-[340px]"
            zoom={12}
          />
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#69736B]" />
        </div>
      ) : filteredWorkers.length === 0 ? (
        <Card className="border-dashed border-[#DFE3DA] bg-white/60 shadow-none">
          <CardContent className="p-10 text-center">
            <MapPin className="mx-auto mb-3 h-9 w-9 text-[#A9B9A5]" />
            <h3 className="text-base font-semibold text-[#252923]">
              No matching workers found in this radius
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-xs text-[#69736B]">
              Try expanding your search radius, clearing the skill filter, or posting a job so nearby workers can apply to you.
            </p>
            <Link href="/request" className="mt-4 inline-block">
              <Button className="rounded-full bg-[#183D32] text-[#F5F2EA] hover:bg-[#426B55]">
                Post a job instead
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {filteredWorkers.map((worker) => (
            <Link
              key={worker.id || (worker as unknown as { worker_id: string }).worker_id}
              href={`/workers/${worker.id || (worker as unknown as { worker_id: string }).worker_id}`}
              className="block"
            >
              <Card className="h-full border-[#DFE3DA] bg-white shadow-none transition-all hover:border-[#426B55]">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#183D32] text-base font-bold text-[#F5F2EA]">
                      {worker.full_name.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-base font-semibold text-[#252923]">
                          {worker.full_name}
                        </h3>
                        {worker.skill_match && (
                          <Badge className="shrink-0 bg-[#477B55]/15 text-[10px] font-medium text-[#183D32]">
                            Skill match
                          </Badge>
                        )}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#69736B]">
                        <span className="flex items-center gap-1 font-medium text-[#252923]">
                          <Star className="h-3.5 w-3.5 text-[#D98B55] fill-[#D98B55]" />
                          {Number(worker.avg_rating).toFixed(1)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#426B55]" />
                          {Number(worker.distance_miles).toFixed(1)} mi away
                        </span>
                        <span>{worker.total_jobs_completed} jobs</span>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[#DFE3DA] pt-2.5 text-xs">
                        <span className="font-semibold text-[#183D32]">
                          ${worker.hourly_rate}/hr
                        </span>
                        <span className="text-[#69736B]">
                          {Number(worker.completion_rate).toFixed(0)}% completion
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#69736B]" />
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
