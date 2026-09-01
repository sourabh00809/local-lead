"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MapPin, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { geocodeAddress } from "@/lib/geo";
import type { ServiceCategory } from "@/types";

export default function RequestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [customerId, setCustomerId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [locationText, setLocationText] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isFlexible, setIsFlexible] = useState(true);
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");

  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const getSupabase = () => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  };

  useEffect(() => {
    const init = async () => {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }

      const { data: profile } = await supabase
        .from("customer_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile) {
        setCustomerId(profile.id);
      } else {
        const { data: newProfile } = await supabase
          .from("customer_profiles")
          .insert({ user_id: user.id, full_name: user.email?.split("@")[0] || "User" })
          .select("id")
          .single();

        if (newProfile) setCustomerId(newProfile.id);
      }

      const { data: cats } = await supabase
        .from("service_categories")
        .select("*")
        .eq("is_active", true)
        .order("name");

      setCategories((cats as ServiceCategory[]) || []);
      setLoading(false);
    };

    init();
  }, [router]);

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !customerId) {
      toast.error("Title and description are required");
      return;
    }

    setSaving(true);
    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("service_requests")
      .insert({
        customer_id: customerId,
        category_id: categoryId,
        title: title.trim(),
        description: description.trim(),
        location_text: locationText.trim() || null,
        lat: coords?.lat || null,
        lng: coords?.lng || null,
        budget_min: budgetMin ? parseFloat(budgetMin) : null,
        budget_max: budgetMax ? parseFloat(budgetMax) : null,
        is_flexible_timing: isFlexible,
        preferred_date: preferredDate || null,
        preferred_time: preferredTime || null,
      })
      .select("id")
      .single();

    if (error) {
      toast.error("Failed to post request");
      setSaving(false);
      return;
    }

    toast.success("Request posted! Workers will start applying.");
    router.push(`/requests/${data.id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Post a Service Request</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell us what you need done and nearby workers will apply
        </p>
      </div>

      <Card className="border-border/50">
        <CardContent className="p-6 space-y-5">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">What do you need done?</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Fix leaking kitchen faucet"
              className="h-10"
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Category</Label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <Badge
                  key={cat.id}
                  variant={categoryId === cat.id ? "default" : "outline"}
                  className="cursor-pointer text-xs py-1.5 transition-all hover:scale-[1.02]"
                  onClick={() => setCategoryId(cat.id)}
                >
                  {cat.name}
                </Badge>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="desc">Description</Label>
            <Textarea
              id="desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the job in detail — what needs to be done, any specific requirements, etc."
              rows={4}
            />
          </div>

          {/* Budget */}
          <div className="space-y-2">
            <Label>Budget (optional)</Label>
            <div className="flex gap-3 items-center">
              <Input
                type="number"
                min={0}
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                placeholder="Min"
                className="h-10 w-28"
              />
              <span className="text-muted-foreground">to</span>
              <Input
                type="number"
                min={0}
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                placeholder="Max"
                className="h-10 w-28"
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <div className="flex gap-2">
              <Input
                id="location"
                value={locationText}
                onChange={(e) => setLocationText(e.target.value)}
                placeholder="e.g., 123 Main St, Los Angeles"
                className="h-10 flex-1"
              />
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={async () => {
                  if (!locationText.trim()) return;
                  const geo = await geocodeAddress(locationText);
                  if (geo) {
                    setCoords({ lat: geo.lat, lng: geo.lng });
                    setLocationText(geo.display_name);
                    toast.success("Location verified");
                  } else {
                    toast.error("Could not find that address");
                  }
                }}
              >
                <MapPin className="h-3.5 w-3.5 mr-1.5" />
                Verify
              </Button>
            </div>
            {coords && (
              <p className="text-xs text-green-600 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Location saved
              </p>
            )}
          </div>

          {/* Timing */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="flexible"
                checked={isFlexible}
                onChange={(e) => setIsFlexible(e.target.checked)}
                className="rounded border-border"
              />
              <Label htmlFor="flexible" className="text-sm cursor-pointer">
                Flexible timing — any time works
              </Label>
            </div>

            {!isFlexible && (
              <div className="flex gap-3">
                <div className="space-y-1.5 flex-1">
                  <Label className="text-xs">Preferred date</Label>
                  <Input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="h-10"
                  />
                </div>
                <div className="space-y-1.5 flex-1">
                  <Label className="text-xs">Preferred time</Label>
                  <Input
                    type="time"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="h-10"
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Button
        className="w-full transition-all hover:scale-[1.01]"
        size="lg"
        disabled={saving || !title.trim() || !description.trim()}
        onClick={handleSubmit}
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          "Post Request"
        )}
      </Button>
    </div>
  );
}
