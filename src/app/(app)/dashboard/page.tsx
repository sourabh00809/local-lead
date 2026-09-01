"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  PlusCircle,
  Clock,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Users,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatDateHeader, greeting, timeAgo } from "@/lib/time";
import type { ServiceRequest } from "@/types";

const statusStyles: Record<string, string> = {
  open: "bg-blue-500/10 text-blue-600",
  assigned: "bg-amber-500/10 text-amber-600",
  in_progress: "bg-purple-500/10 text-purple-600",
  completed: "bg-green-500/10 text-green-600",
  cancelled: "bg-muted text-muted-foreground",
};

export default function CustomerDashboard() {
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [recentRequests, setRecentRequests] = useState<ServiceRequest[]>([]);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  const getSupabase = () => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  };

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      let { data: profile } = await supabase
        .from("customer_profiles")
        .select("id, full_name")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!profile) {
        const { data: newProfile } = await supabase
          .from("customer_profiles")
          .insert({
            user_id: user.id,
            full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "Customer",
          })
          .select("id, full_name")
          .single();

        profile = newProfile;
      }

      if (!profile) { setLoading(false); return; }
      setName(profile.full_name);

      const { data: requests } = await supabase
        .from("service_requests")
        .select("*")
        .eq("customer_id", profile.id)
        .order("created_at", { ascending: false })
        .limit(5);

      setRecentRequests((requests as ServiceRequest[]) || []);
      setLoading(false);
    };

    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const activeRequests = recentRequests.filter(
    (r) => r.status === "open" || r.status === "assigned" || r.status === "in_progress"
  );

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {greeting()}{name ? `, ${name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDateHeader(new Date())}
          </p>
        </div>
        <Link href="/request">
          <Button className="transition-all hover:scale-[1.02]">
            <PlusCircle className="mr-2 h-4 w-4" />
            Post a Request
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
                <Clock className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none">{activeRequests.length}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-500/10">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none">
                  {recentRequests.filter((r) => r.status === "completed").length}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold leading-none">
                  <Link href="/workers" className="hover:underline">Browse</Link>
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">Workers near you</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold">Recent Requests</h2>
          <Link href="/requests" className="text-xs text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {recentRequests.length === 0 ? (
          <Card className="border-border/50 border-dashed">
            <CardContent className="p-10 text-center">
              <PlusCircle className="h-9 w-9 text-muted-foreground/30 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-muted-foreground">No requests yet</h3>
              <p className="text-xs text-muted-foreground mt-1 mb-4">
                Post your first service request to get started
              </p>
              <Link href="/request">
                <Button size="sm">
                  <PlusCircle className="mr-1.5 h-3.5 w-3.5" />
                  Post a Request
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {recentRequests.map((req) => (
              <Link key={req.id} href={`/requests/${req.id}`}>
                <Card className="border-border/50 transition-all hover:shadow-sm cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold truncate">{req.title}</h3>
                          <Badge variant="secondary" className={`text-[10px] shrink-0 ${statusStyles[req.status]}`}>
                            {req.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{req.description}</p>
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
                          {req.lat && req.lng && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {req.location_text || "Location set"}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {timeAgo(new Date(req.created_at))}
                          </span>
                          {req.budget_min && (
                            <span>${req.budget_min}{req.budget_max ? `-$${req.budget_max}` : ""}</span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
