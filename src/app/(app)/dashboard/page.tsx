"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  PlusCircle,
  Clock,
  CheckCircle2,
  ArrowRight,
  Users,
  MapPin,
  Search,
  Navigation,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDateHeader, greeting, timeAgo } from "@/lib/time";
import { toast } from "sonner";
import type { ServiceRequest } from "@/types";

const statusMeta: Record<string, { label: string; style: string }> = {
  open: { label: "Posted", style: "bg-[#ECEFE7] text-[#183D32]" },
  assigned: { label: "Accepted", style: "bg-[#C58A48]/15 text-[#8A5A22]" },
  in_progress: { label: "In progress", style: "bg-[#D98B55]/20 text-[#9A4E1F]" },
  completed: { label: "Completed", style: "bg-[#477B55]/15 text-[#183D32]" },
  cancelled: { label: "Cancelled", style: "bg-[#DFE3DA]/60 text-[#69736B]" },
};

export default function CustomerDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [locationLabel, setLocationLabel] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentRequests, setRecentRequests] = useState<ServiceRequest[]>([]);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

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

      let { data: profile } = await supabase
        .from("customer_profiles")
        .select("id, full_name, default_address, default_lat, default_lng")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!profile) {
        const { data: newProfile } = await supabase
          .from("customer_profiles")
          .insert({
            user_id: user.id,
            full_name:
              user.user_metadata?.full_name ||
              user.email?.split("@")[0] ||
              "Neighbour",
          })
          .select("id, full_name, default_address, default_lat, default_lng")
          .single();

        profile = newProfile;
      }

      if (!profile) {
        setLoading(false);
        return;
      }
      setProfileId(profile.id);
      setName(profile.full_name);
      if (profile.default_address) {
        setLocationLabel(profile.default_address);
      } else if (profile.default_lat && profile.default_lng) {
        setLocationLabel(
          `${Number(profile.default_lat).toFixed(3)}, ${Number(profile.default_lng).toFixed(3)}`
        );
      }

      const { data: requests } = await supabase
        .from("service_requests")
        .select("*")
        .eq("customer_id", profile.id)
        .order("created_at", { ascending: false })
        .limit(8);

      setRecentRequests((requests as ServiceRequest[]) || []);
      setLoading(false);
    };

    load();
  }, []);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation || !profileId) {
      toast.error("Location is not available in this browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const supabase = getSupabase();
        await supabase
          .from("customer_profiles")
          .update({
            default_lat: lat,
            default_lng: lng,
            default_address: `Current area (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
          })
          .eq("id", profileId);
        setLocationLabel(`Current area (${lat.toFixed(3)}, ${lng.toFixed(3)})`);
        setLocating(false);
        toast.success("Neighbourhood location updated");
      },
      () => {
        setLocating(false);
        toast.error("Location permission denied. You can still enter an address when posting or browsing.");
      },
      { timeout: 8000 }
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/workers?skill=${encodeURIComponent(q)}` : "/workers");
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-[#ECEFE7]" />
        <div className="h-14 w-full rounded-2xl bg-[#ECEFE7]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-24 rounded-2xl bg-[#ECEFE7]" />
          <div className="h-24 rounded-2xl bg-[#ECEFE7]" />
          <div className="h-24 rounded-2xl bg-[#ECEFE7]" />
        </div>
      </div>
    );
  }

  const activeRequests = recentRequests.filter(
    (r) => r.status === "open" || r.status === "assigned" || r.status === "in_progress"
  );
  const completedRequests = recentRequests.filter((r) => r.status === "completed");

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
            {name ? `, ${name.split(" ")[0]}` : ""}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#69736B]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFE3DA] bg-white px-3 py-1">
              <MapPin className="h-3.5 w-3.5 text-[#426B55]" />
              {locationLabel || "Location not set"}
            </span>
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#183D32] hover:bg-[#ECEFE7] transition-colors"
            >
              <Navigation className="h-3 w-3" />
              {locating ? "Updating..." : "Use current location"}
            </button>
          </div>
        </div>

        <Link href="/request">
          <Button className="h-11 rounded-full bg-[#183D32] px-5 text-sm font-semibold text-[#F5F2EA] hover:bg-[#426B55]">
            <PlusCircle className="mr-2 h-4 w-4" />
            Post a job
          </Button>
        </Link>
      </div>

      {/* Search Services Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col gap-2 rounded-2xl border border-[#DFE3DA] bg-white p-2 sm:flex-row sm:items-center shadow-xs"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#69736B]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="What do you need help with? (e.g. Plumbing, Cleaning, Electrical)"
            className="h-11 border-0 bg-transparent pl-10 shadow-none focus-visible:ring-0"
          />
        </div>
        <Button
          type="submit"
          className="h-10 rounded-xl bg-[#183D32] px-5 text-sm font-semibold text-[#F5F2EA] hover:bg-[#426B55]"
        >
          Find nearby
        </Button>
      </form>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ECEFE7] text-[#183D32]">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold leading-none text-[#252923]">
                {activeRequests.length}
              </p>
              <p className="mt-1 text-xs text-[#69736B]">Active jobs</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#DFE3DA] bg-white shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#477B55]/12 text-[#477B55]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold leading-none text-[#252923]">
                {completedRequests.length}
              </p>
              <p className="mt-1 text-xs text-[#69736B]">Completed jobs</p>
            </div>
          </CardContent>
        </Card>

        <Link href="/workers" className="block">
          <Card className="border-[#DFE3DA] bg-[#ECEFE7]/70 shadow-none transition-colors hover:border-[#426B55] hover:bg-[#ECEFE7] h-full">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#183D32] text-[#F5F2EA]">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-base font-bold leading-none text-[#183D32]">
                    Explore nearby
                  </p>
                  <p className="mt-1 text-xs text-[#69736B]">
                    Compare local professionals
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#183D32]" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Jobs */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#252923] dark:text-[#F5F2EA]">
            Your recent jobs
          </h2>
          <Link
            href="/requests"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#183D32] hover:underline"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentRequests.length === 0 ? (
          <Card className="border-dashed border-[#DFE3DA] bg-white/60 shadow-none">
            <CardContent className="p-10 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECEFE7] text-[#183D32]">
                <PlusCircle className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-[#252923]">
                No jobs posted yet
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-xs text-[#69736B]">
                Describe what you need done and nearby workers will send applications with their rates.
              </p>
              <Link href="/request" className="mt-5 inline-block">
                <Button className="rounded-full bg-[#183D32] text-[#F5F2EA] hover:bg-[#426B55]">
                  Post your first job
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2.5">
            {recentRequests.slice(0, 5).map((req) => {
              const meta = statusMeta[req.status] || statusMeta.open;
              return (
                <Link key={req.id} href={`/requests/${req.id}`} className="block">
                  <Card className="border-[#DFE3DA] bg-white shadow-none transition-all hover:border-[#426B55]">
                    <CardContent className="p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm sm:text-base font-semibold text-[#252923]">
                              {req.title}
                            </h3>
                            <Badge
                              variant="secondary"
                              className={`text-[11px] font-medium ${meta.style}`}
                            >
                              {meta.label}
                            </Badge>
                          </div>
                          <p className="mt-1 line-clamp-1 text-xs text-[#69736B]">
                            {req.description}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#69736B]">
                            {req.location_text && (
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-[#426B55]" />
                                {req.location_text}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {timeAgo(new Date(req.created_at))}
                            </span>
                            {req.budget_min != null && (
                              <span className="font-medium text-[#252923]">
                                ${req.budget_min}
                                {req.budget_max ? `–$${req.budget_max}` : ""}
                              </span>
                            )}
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
        )}
      </div>
    </div>
  );
}
