"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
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
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { geocodeAddress } from "@/lib/geo";
import type { WorkerProfile, WorkerSkill } from "@/types";

const skillOptions = [
  "Plumbing", "Electrical", "Cleaning", "Handyman", "HVAC",
  "Painting", "Moving", "Landscaping", "Pest Control", "Delivery",
  "Carpentry", "Roofing", "Flooring", "Appliance Repair", "Locksmith",
];

const vehicleOptions = ["bike", "car", "truck", "none"];

export default function WorkerProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workerId, setWorkerId] = useState<string | null>(null);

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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data: wp } = await supabase
        .from("worker_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (wp) {
        const profile = wp as WorkerProfile;
        setWorkerId(profile.id);
        setFullName(profile.full_name);
        setPhone(profile.phone || "");
        setBio(profile.bio || "");
        setHourlyRate(String(profile.hourly_rate));
        setServiceRadius(String(profile.service_radius_miles));
        setVehicleType(profile.vehicle_type || "none");
        setHomeAddress(profile.home_address || "");
        if (profile.home_lat && profile.home_lng) {
          setHomeCoords({ lat: Number(profile.home_lat), lng: Number(profile.home_lng) });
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

  const handleSave = async () => {
    if (!workerId || !fullName.trim()) {
      toast.error("Full name is required");
      return;
    }
    setSaving(true);
    const supabase = getSupabase();

    await supabase.from("worker_profiles").update({
      full_name: fullName.trim(),
      phone: phone.trim() || null,
      bio: bio.trim() || null,
      hourly_rate: parseFloat(hourlyRate) || 0,
      service_radius_miles: parseInt(serviceRadius) || 15,
      vehicle_type: vehicleType === "none" ? null : vehicleType,
      home_address: homeAddress.trim() || null,
      home_lat: homeCoords?.lat || null,
      home_lng: homeCoords?.lng || null,
      onboarding_completed: true,
      status: "available",
    }).eq("id", workerId);

    setSaving(false);
    toast.success("Profile saved!");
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
        <h1 className="text-2xl font-bold tracking-tight">Worker Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Set up your profile to start getting jobs
        </p>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <User className="h-4 w-4" />
            Basic Info
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0 space-y-4">
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-10" />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Optional" className="h-10" />
          </div>
          <div className="space-y-2">
            <Label>Bio</Label>
            <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell customers about yourself..." rows={3} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Pricing & Area
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Hourly Rate ($)</Label>
              <Input type="number" min={0} value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className="h-10" />
            </div>
            <div className="space-y-2">
              <Label>Service Radius (miles)</Label>
              <Input type="number" min={1} max={100} value={serviceRadius} onChange={(e) => setServiceRadius(e.target.value)} className="h-10" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Vehicle Type</Label>
            <div className="flex gap-2">
              {vehicleOptions.map((v) => (
                <Badge
                  key={v}
                  variant={vehicleType === v ? "default" : "outline"}
                  className="cursor-pointer capitalize"
                  onClick={() => setVehicleType(v)}
                >
                  {v}
                </Badge>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Home Address / Base Location</Label>
            <div className="flex gap-2">
              <Input value={homeAddress} onChange={(e) => setHomeAddress(e.target.value)} placeholder="e.g., 123 Main St" className="h-10 flex-1" />
              <Button variant="outline" size="sm" className="shrink-0" onClick={async () => {
                if (!homeAddress.trim()) return;
                const geo = await geocodeAddress(homeAddress);
                if (geo) { setHomeCoords({ lat: geo.lat, lng: geo.lng }); setHomeAddress(geo.display_name); toast.success("Location verified"); }
                else { toast.error("Could not find address"); }
              }}>
                <MapPin className="h-3.5 w-3.5 mr-1.5" />
                Verify
              </Button>
            </div>
            {homeCoords && (
              <p className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" />Location saved</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Wrench className="h-4 w-4" />
            Skills
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0 space-y-4">
          <div className="flex gap-2">
            <select
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Select a skill...</option>
              {skillOptions.filter((s) => !skills.find((sk) => sk.skill_name === s)).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <Button variant="outline" size="sm" onClick={addSkill} disabled={!newSkill || !workerId}>
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Add
            </Button>
          </div>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge key={skill.id} variant="secondary" className="gap-1.5 pr-2 text-xs py-1.5">
                  {skill.skill_name}
                  <button onClick={() => removeSkill(skill.id)} className="ml-0.5 rounded-full p-0.5 hover:bg-muted">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Button className="w-full" size="lg" onClick={handleSave} disabled={saving}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="mr-2 h-4 w-4" />Save Profile</>}
      </Button>
    </div>
  );
}
