"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  User,
  MapPin,
  Wrench,
  DollarSign,
  Save,
  Plus,
  X,
  Loader2,
  CheckCircle2,
  Navigation,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { geocodeAddress } from "@/lib/geo";
import { TrustSignals } from "@/components/TrustBadge";
import type { WorkerProfile, WorkerSkill } from "@/types";

const skillOptions = [
  "Plumbing",
  "Electrical",
  "Cleaning",
  "Handyman",
  "HVAC",
  "Painting",
  "Moving",
  "Landscaping",
  "Pest Control",
  "Delivery",
  "Carpentry",
  "Roofing",
  "Flooring",
  "Appliance Repair",
  "Locksmith",
];

const vehicleOptions = ["bike", "car", "truck", "none"];

export default function WorkerProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workerId, setWorkerId] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<WorkerProfile | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [serviceRadius, setServiceRadius] = useState("15");
  const [vehicleType, setVehicleType] = useState("none");
  const [homeAddress, setHomeAddress] = useState("");
  const [homeCoords, setHomeCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [skills, setSkills] = useState<WorkerSkill[]>([]);
  const [newSkill, setNewSkill] = useState("");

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

      const { data: wp } = await supabase
        .from("worker_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (wp) {
        const profile = wp as WorkerProfile;
        setProfileData(profile);
        setWorkerId(profile.id);
        setFullName(profile.full_name);
        setPhone(profile.phone || "");
        setBio(profile.bio || "");
        setHourlyRate(String(profile.hourly_rate));
        setServiceRadius(String(profile.service_radius_miles));
        setVehicleType(profile.vehicle_type || "none");
        setHomeAddress(profile.home_address || "");
        if (profile.home_lat && profile.home_lng) {
          setHomeCoords({
            lat: Number(profile.home_lat),
            lng: Number(profile.home_lng),
          });
        }

        const { data: sk } = await supabase
          .from("worker_skills")
          .select("*")
          .eq("worker_id", profile.id);

        setSkills((sk as WorkerSkill[]) || []);
      }

      setLoading(false);
    };

    load();
  }, []);

  const addSkill = async () => {
    if (!newSkill.trim() || !workerId) return;
    const supabase = getSupabase();
    const { data } = await supabase
      .from("worker_skills")
      .insert({ worker_id: workerId, skill_name: newSkill.trim() })
      .select()
      .single();

    if (data) {
      setSkills([...skills, data as WorkerSkill]);
      setNewSkill("");
    }
  };

  const removeSkill = async (skillId: string) => {
    const supabase = getSupabase();
    await supabase.from("worker_skills").delete().eq("id", skillId);
    setSkills(skills.filter((s) => s.id !== skillId));
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Location is not supported in this browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setHomeCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        if (!homeAddress.trim()) {
          setHomeAddress(
            `Current area (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`
          );
        }
        toast.success("Location captured");
      },
      () => {
        toast.error("Location permission denied");
      },
      { timeout: 8000 }
    );
  };

  const handleSave = async () => {
    if (!workerId || !fullName.trim()) {
      toast.error("Full name is required");
      return;
    }
    setSaving(true);
    const supabase = getSupabase();

    await supabase
      .from("worker_profiles")
      .update({
        full_name: fullName.trim(),
        phone: phone.trim() || null,
        bio: bio.trim() || null,
        hourly_rate: parseFloat(hourlyRate) || 0,
        service_radius_miles: parseInt(serviceRadius) || 15,
        vehicle_type: vehicleType === "none" ? null : vehicleType,
        home_address: homeAddress.trim() || null,
        home_lat: homeCoords?.lat || null,
        home_lng: homeCoords?.lng || null,
        current_lat: homeCoords?.lat || null,
        current_lng: homeCoords?.lng || null,
        onboarding_completed: true,
        status: "available",
      })
      .eq("id", workerId);

    setSaving(false);
    toast.success("Worker profile saved!");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#69736B]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#426B55]">
          Worker identity
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#252923] dark:text-[#F5F2EA]">
          Your Nabor profile
        </h1>
        <p className="mt-1 text-sm text-[#69736B]">
          Keep your skills, pricing, and neighbourhood radius up to date
        </p>
        {profileData && (
          <div className="mt-3">
            <TrustSignals worker={profileData} />
          </div>
        )}
      </div>

      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-[#252923]">
            <User className="h-4 w-4 text-[#426B55]" />
            Basic info
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0 space-y-4">
          <div className="space-y-2">
            <Label>Full name</Label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-11 rounded-xl border-[#DFE3DA]"
            />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Optional"
              className="h-11 rounded-xl border-[#DFE3DA]"
            />
          </div>
          <div className="space-y-2">
            <Label>Introduction</Label>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell neighbours about your experience and the work you do..."
              rows={3}
              className="rounded-xl border-[#DFE3DA]"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-[#252923]">
            <DollarSign className="h-4 w-4 text-[#426B55]" />
            Pricing & neighbourhood radius
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Hourly rate ($)</Label>
              <Input
                type="number"
                min={0}
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="h-11 rounded-xl border-[#DFE3DA]"
              />
            </div>
            <div className="space-y-2">
              <Label>Service radius (miles)</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={serviceRadius}
                onChange={(e) => setServiceRadius(e.target.value)}
                className="h-11 rounded-xl border-[#DFE3DA]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Transport</Label>
            <div className="flex flex-wrap gap-2">
              {vehicleOptions.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVehicleType(v)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-all ${
                    vehicleType === v
                      ? "border-[#183D32] bg-[#183D32] text-[#F5F2EA]"
                      : "border-[#DFE3DA] bg-[#F5F2EA]/60 text-[#252923]"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Home / base neighbourhood</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                value={homeAddress}
                onChange={(e) => setHomeAddress(e.target.value)}
                placeholder="e.g., 123 Main St"
                className="h-11 flex-1 rounded-xl border-[#DFE3DA]"
              />
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  if (!homeAddress.trim()) return;
                  const geo = await geocodeAddress(homeAddress);
                  if (geo) {
                    setHomeCoords({ lat: geo.lat, lng: geo.lng });
                    setHomeAddress(geo.display_name);
                    toast.success("Location verified");
                  } else {
                    toast.error("Could not find address");
                  }
                }}
                className="h-11 shrink-0 rounded-xl border-[#DFE3DA]"
              >
                <MapPin className="mr-1.5 h-3.5 w-3.5" />
                Verify
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleUseCurrentLocation}
                className="h-11 shrink-0 rounded-xl border-[#DFE3DA]"
              >
                <Navigation className="mr-1.5 h-3.5 w-3.5" />
                Current
              </Button>
            </div>
            {homeCoords && (
              <p className="flex items-center gap-1 text-xs font-medium text-[#477B55]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Base coordinates saved
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-[#252923]">
            <Wrench className="h-4 w-4 text-[#426B55]" />
            Skills
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0 space-y-4">
          <div className="flex gap-2">
            <select
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-[#DFE3DA] bg-[#F5F2EA]/50 px-3 py-2 text-sm"
            >
              <option value="">Select a skill...</option>
              {skillOptions
                .filter((s) => !skills.find((sk) => sk.skill_name === s))
                .map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
            </select>
            <Button
              type="button"
              variant="outline"
              onClick={addSkill}
              disabled={!newSkill || !workerId}
              className="h-11 rounded-xl border-[#DFE3DA] px-4"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Add
            </Button>
          </div>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge
                  key={skill.id}
                  variant="secondary"
                  className="gap-1.5 rounded-full bg-[#ECEFE7] px-3 py-1.5 text-xs text-[#252923]"
                >
                  {skill.skill_name}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill.id)}
                    className="ml-0.5 rounded-full p-0.5 hover:bg-[#DFE3DA]"
                    aria-label={`Remove ${skill.skill_name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Button
        className="h-12 w-full rounded-full bg-[#183D32] text-[#F5F2EA] hover:bg-[#426B55]"
        size="lg"
        onClick={handleSave}
        disabled={saving}
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <Save className="mr-2 h-4 w-4" />
            Save profile
          </>
        )}
      </Button>
    </div>
  );
}
