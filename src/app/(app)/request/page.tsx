"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  MapPin,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Navigation,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { geocodeAddress } from "@/lib/geo";
import type { ServiceCategory } from "@/types";

const STEPS = [
  { id: 1, label: "What" },
  { id: 2, label: "Where" },
  { id: 3, label: "Details" },
  { id: 4, label: "Review" },
];

export default function RequestPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifyingLoc, setVerifyingLoc] = useState(false);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [customerId, setCustomerId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [isNegotiable, setIsNegotiable] = useState(true);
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
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("customer_profiles")
        .select("id, default_address, default_lat, default_lng")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profile) {
        setCustomerId(profile.id);
        if (profile.default_address) setLocationText(profile.default_address);
        if (profile.default_lat && profile.default_lng) {
          setCoords({
            lat: Number(profile.default_lat),
            lng: Number(profile.default_lng),
          });
        }
      } else {
        const { data: newProfile } = await supabase
          .from("customer_profiles")
          .insert({
            user_id: user.id,
            full_name: user.email?.split("@")[0] || "Neighbour",
          })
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

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Location is not supported by your browser");
      return;
    }
    setVerifyingLoc(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        if (!locationText.trim()) {
          setLocationText(
            `Current area (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`
          );
        }
        setVerifyingLoc(false);
        toast.success("Location captured");
      },
      () => {
        setVerifyingLoc(false);
        toast.error("Permission denied. Please enter your neighbourhood or street address.");
      },
      { timeout: 8000 }
    );
  };

  const handleVerifyAddress = async () => {
    if (!locationText.trim()) return;
    setVerifyingLoc(true);
    const geo = await geocodeAddress(locationText);
    setVerifyingLoc(false);
    if (geo) {
      setCoords({ lat: geo.lat, lng: geo.lng });
      setLocationText(geo.display_name);
      toast.success("Location verified");
    } else {
      toast.error("Could not find that address");
    }
  };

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
        is_budget_negotiable: isNegotiable,
        is_flexible_timing: isFlexible,
        preferred_date: preferredDate || null,
        preferred_time: preferredTime || null,
      })
      .select("id")
      .single();

    if (error) {
      toast.error("Failed to post job");
      setSaving(false);
      return;
    }

    toast.success("Job posted! Nearby workers can now apply.");
    router.push(`/requests/${data.id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#69736B]" />
      </div>
    );
  }

  const selectedCategory = categories.find((c) => c.id === categoryId);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#426B55]">
          Post a neighbourhood job
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#252923] dark:text-[#F5F2EA]">
          {step === 1 && "What do you need done?"}
          {step === 2 && "Where is the job?"}
          {step === 3 && "Budget & timing"}
          {step === 4 && "Review and post"}
        </h1>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const active = s.id === step;
          const done = s.id < step;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id < step) setStep(s.id);
              }}
              className={`rounded-xl border px-3 py-2 text-left transition-all ${
                active
                  ? "border-[#183D32] bg-[#183D32] text-[#F5F2EA]"
                  : done
                  ? "border-[#A9B9A5] bg-[#ECEFE7] text-[#183D32]"
                  : "border-[#DFE3DA] bg-white text-[#69736B]"
              }`}
            >
              <span className="block font-mono text-[10px] opacity-80">
                0{s.id}
              </span>
              <span className="block text-xs font-semibold">{s.label}</span>
            </button>
          );
        })}
      </div>

      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardContent className="p-6 space-y-5">
          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="title">Job title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Fix leaking kitchen faucet"
                  className="h-11 rounded-xl border-[#DFE3DA]"
                />
              </div>

              <div className="space-y-2">
                <Label>Service category</Label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                        categoryId === cat.id
                          ? "border-[#183D32] bg-[#183D32] text-[#F5F2EA]"
                          : "border-[#DFE3DA] bg-[#F5F2EA]/60 text-[#252923] hover:border-[#426B55]"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Textarea
                  id="desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the task, access notes, or any specific tools needed."
                  rows={4}
                  className="rounded-xl border-[#DFE3DA]"
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="rounded-2xl border border-[#DFE3DA] bg-[#ECEFE7]/60 p-4 text-xs text-[#69736B]">
                <p className="flex items-center gap-1.5 font-semibold text-[#183D32]">
                  <ShieldCheck className="h-4 w-4 text-[#477B55]" />
                  Location privacy
                </p>
                <p className="mt-1">
                  Your location is used to match nearby workers. Exact address details are only for the person you choose to work with.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Address or neighbourhood</Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    id="location"
                    value={locationText}
                    onChange={(e) => setLocationText(e.target.value)}
                    placeholder="e.g., Indiranagar 12th Main, Bengaluru"
                    className="h-11 flex-1 rounded-xl border-[#DFE3DA]"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={verifyingLoc}
                    onClick={handleVerifyAddress}
                    className="h-11 rounded-xl border-[#DFE3DA]"
                  >
                    <MapPin className="h-4 w-4 mr-1.5" />
                    Verify
                  </Button>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={handleUseCurrentLocation}
                disabled={verifyingLoc}
                className="w-full h-11 rounded-xl border-[#DFE3DA] bg-[#F5F2EA]/50 hover:bg-[#ECEFE7]"
              >
                <Navigation className="h-4 w-4 mr-2 text-[#183D32]" />
                {verifyingLoc ? "Detecting location..." : "Use my current location"}
              </Button>

              {coords && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#477B55]">
                  <CheckCircle2 className="h-4 w-4" />
                  Coordinates saved for nearby matching
                </p>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <div className="space-y-2">
                <Label>Budget range (optional)</Label>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    min={0}
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(e.target.value)}
                    placeholder="Min"
                    className="h-11 w-32 rounded-xl border-[#DFE3DA]"
                  />
                  <span className="text-sm text-[#69736B]">to</span>
                  <Input
                    type="number"
                    min={0}
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="Max"
                    className="h-11 w-32 rounded-xl border-[#DFE3DA]"
                  />
                </div>
                <label className="mt-2 flex items-center gap-2 text-xs text-[#69736B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isNegotiable}
                    onChange={(e) => setIsNegotiable(e.target.checked)}
                    className="rounded border-[#DFE3DA]"
                  />
                  Open to bids from nearby workers
                </label>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#DFE3DA]">
                <Label>Preferred timing</Label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFlexible}
                    onChange={(e) => setIsFlexible(e.target.checked)}
                    className="rounded border-[#DFE3DA]"
                  />
                  Flexible timing — any time works
                </label>

                {!isFlexible && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Preferred date</Label>
                      <Input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="h-11 rounded-xl border-[#DFE3DA]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Preferred time</Label>
                      <Input
                        type="time"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="h-11 rounded-xl border-[#DFE3DA]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#DFE3DA] bg-[#F5F2EA]/50 p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#252923]">{title}</h2>
                    {selectedCategory && (
                      <span className="mt-1 inline-block rounded-full bg-[#ECEFE7] px-2.5 py-0.5 text-xs font-medium text-[#183D32]">
                        {selectedCategory.name}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-sm text-[#69736B] whitespace-pre-line">
                  {description}
                </p>
                <div className="grid grid-cols-1 gap-2 border-t border-[#DFE3DA] pt-3 text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-[#69736B] block">Location</span>
                    <span className="font-medium text-[#252923]">
                      {locationText || "Not specified"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#69736B] block">Budget</span>
                    <span className="font-medium text-[#252923]">
                      {budgetMin || budgetMax
                        ? `$${budgetMin || "0"} – $${budgetMax || "Open"}`
                        : "Open to bids"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#69736B] block">Timing</span>
                    <span className="font-medium text-[#252923]">
                      {isFlexible
                        ? "Flexible"
                        : `${preferredDate || "TBD"} ${preferredTime || ""}`}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#69736B]">
                Posting is free. You&apos;ll be able to review applicants, compare distance and ratings, and choose who to hire.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-3">
        {step > 1 ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep(step - 1)}
            className="h-11 rounded-full border-[#DFE3DA] px-5"
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back
          </Button>
        ) : (
          <div />
        )}

        {step < 4 ? (
          <Button
            type="button"
            onClick={() => {
              if (step === 1 && (!title.trim() || !description.trim())) {
                toast.error("Please add a title and description first");
                return;
              }
              setStep(step + 1);
            }}
            className="h-11 rounded-full bg-[#183D32] px-6 text-[#F5F2EA] hover:bg-[#426B55]"
          >
            Continue
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        ) : (
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="h-11 rounded-full bg-[#183D32] px-7 text-[#F5F2EA] hover:bg-[#426B55]"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Post job to neighbourhood"
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
