"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, X, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { WorkerAvailability } from "@/types";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const TIME_SLOTS = [
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
  "18:00", "19:00", "20:00", "21:00",
];

export default function SchedulePage() {
  const [loading, setLoading] = useState(true);
  const [workerId, setWorkerId] = useState<string | null>(null);
  const [availability, setAvailability] = useState<WorkerAvailability[]>([]);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [startSlot, setStartSlot] = useState("09:00");
  const [endSlot, setEndSlot] = useState("17:00");
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  const getSupabase = () => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  };

  const loadAvailability = useCallback(async () => {
    if (!workerId) return;
    const supabase = getSupabase();
    const { data } = await supabase
      .from("worker_availability")
      .select("*")
      .eq("worker_id", workerId)
      .order("day_of_week")
      .order("start_time");

    setAvailability((data as WorkerAvailability[]) || []);
    setLoading(false);
  }, [workerId]);

  useEffect(() => {
    const init = async () => {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data: wp } = await supabase
        .from("worker_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (wp) {
        setWorkerId(wp.id);
      }
      setLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (workerId) loadAvailability();
  }, [workerId, loadAvailability]);

  const addSlot = async () => {
    if (!workerId) return;
    const supabase = getSupabase();
    const { error } = await supabase.from("worker_availability").insert({
      worker_id: workerId,
      day_of_week: selectedDay,
      start_time: startSlot,
      end_time: endSlot,
    });

    if (error) {
      toast.error("Slot already exists or invalid");
      return;
    }
    toast.success("Availability added");
    loadAvailability();
  };

  const removeSlot = async (slotId: string) => {
    const supabase = getSupabase();
    await supabase.from("worker_availability").delete().eq("id", slotId);
    setAvailability(availability.filter((a) => a.id !== slotId));
    toast.success("Slot removed");
  };

  const slotsForDay = availability.filter((a) => a.day_of_week === selectedDay);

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
        <h1 className="text-2xl font-bold tracking-tight">Availability Schedule</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Set your weekly availability to receive job notifications
        </p>
      </div>

      {/* Day selector */}
      <div className="flex gap-1 overflow-x-auto pb-2">
        {DAYS.map((day, i) => (
          <button
            key={day}
            onClick={() => setSelectedDay(i)}
            className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
              selectedDay === i
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {day.slice(0, 3)}
          </button>
        ))}
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4" />
            {DAYS[selectedDay]} — Add Time Slot
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="flex items-end gap-3">
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">From</label>
              <select
                value={startSlot}
                onChange={(e) => setStartSlot(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">To</label>
              <select
                value={endSlot}
                onChange={(e) => setEndSlot(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                {TIME_SLOTS.filter((t) => t > startSlot).map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <Button size="sm" onClick={addSlot} disabled={!workerId}>
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Existing slots */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            {DAYS[selectedDay]} Schedule ({slotsForDay.length} slots)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          {slotsForDay.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No availability set for {DAYS[selectedDay].toLowerCase()}
            </p>
          ) : (
            <div className="space-y-2">
              {slotsForDay.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                  <div className="flex items-center gap-3 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span className="font-medium">
                      {slot.start_time.slice(0, 5)} — {slot.end_time.slice(0, 5)}
                    </span>
                  </div>
                  <button onClick={() => removeSlot(slot.id)} className="text-muted-foreground hover:text-destructive">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status toggle */}
      <Button
        variant="outline"
        className="w-full"
        onClick={async () => {
          if (!workerId) return;
          const supabase = getSupabase();
          const { data: wp } = await supabase
            .from("worker_profiles")
            .select("status")
            .eq("id", workerId)
            .single();

          const newStatus = (wp as any)?.status === "available" ? "offline" : "available";
          await supabase.from("worker_profiles").update({ status: newStatus }).eq("id", workerId);
          toast.success(`You're now ${newStatus}`);
        }}
      >
        Toggle Online/Offline
      </Button>
    </div>
  );
}
