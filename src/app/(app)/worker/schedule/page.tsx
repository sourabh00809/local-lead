"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  const [status, setStatus] = useState<string>("offline");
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
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data: wp } = await supabase
        .from("worker_profiles")
        .select("id, status")
        .eq("user_id", user.id)
        .maybeSingle();

      if (wp) {
        setWorkerId(wp.id);
        setStatus(wp.status);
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
    toast.success("Working hours added");
    loadAvailability();
  };

  const removeSlot = async (slotId: string) => {
    const supabase = getSupabase();
    await supabase.from("worker_availability").delete().eq("id", slotId);
    setAvailability(availability.filter((a) => a.id !== slotId));
    toast.success("Slot removed");
  };

  const toggleStatus = async () => {
    if (!workerId) return;
    const supabase = getSupabase();
    const newStatus = status === "available" ? "offline" : "available";
    await supabase
      .from("worker_profiles")
      .update({ status: newStatus })
      .eq("id", workerId);
    setStatus(newStatus);
    toast.success(`You're now ${newStatus}`);
  };

  const slotsForDay = availability.filter((a) => a.day_of_week === selectedDay);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-[#69736B]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#426B55]">
            Working hours
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#252923] dark:text-[#F5F2EA]">
            Availability schedule
          </h1>
          <p className="mt-1 text-sm text-[#69736B]">
            Choose when you&apos;re available for neighbourhood jobs
          </p>
        </div>

        <Button
          variant="outline"
          onClick={toggleStatus}
          className={`self-start rounded-full border px-4 ${status === "available"
              ? "border-[#477B55] bg-[#477B55]/15 text-[#183D32]"
              : "border-[#DFE3DA] bg-white text-[#69736B]"
            }`}
        >
          <span
            className={`mr-2 h-2 w-2 rounded-full ${status === "available" ? "bg-[#477B55]" : "bg-[#69736B]"
              }`}
          />
          {status === "available" ? "Available" : "Offline"}
        </Button>
      </div>

      {/* Day selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-2">
        {DAYS.map((day, i) => (
          <button
            key={day}
            type="button"
            onClick={() => setSelectedDay(i)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all ${selectedDay === i
                ? "bg-[#183D32] text-[#F5F2EA]"
                : "bg-[#ECEFE7] text-[#69736B] hover:text-[#252923]"
              }`}
          >
            {day.slice(0, 3)}
          </button>
        ))}
      </div>

      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-[#252923]">
            <Clock className="h-4 w-4 text-[#426B55]" />
            {DAYS[selectedDay]} — Add working hours
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5">
              <label className="text-xs text-[#69736B]">From</label>
              <select
                value={startSlot}
                onChange={(e) => setStartSlot(e.target.value)}
                className="h-10 rounded-xl border border-[#DFE3DA] bg-[#F5F2EA]/50 px-3 text-sm"
              >
                {TIME_SLOTS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-[#69736B]">To</label>
              <select
                value={endSlot}
                onChange={(e) => setEndSlot(e.target.value)}
                className="h-10 rounded-xl border border-[#DFE3DA] bg-[#F5F2EA]/50 px-3 text-sm"
              >
                {TIME_SLOTS.filter((t) => t > startSlot).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <Button
              onClick={addSlot}
              disabled={!workerId}
              className="h-10 rounded-full bg-[#183D32] px-5 text-[#F5F2EA] hover:bg-[#426B55]"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Add slot
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-[#DFE3DA] bg-white shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-[#252923]">
            {DAYS[selectedDay]} ({slotsForDay.length} slot{slotsForDay.length === 1 ? "" : "s"})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          {slotsForDay.length === 0 ? (
            <p className="py-4 text-center text-sm text-[#69736B]">
              No hours set for {DAYS[selectedDay]}
            </p>
          ) : (
            <div className="space-y-2">
              {slotsForDay.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between rounded-xl border border-[#DFE3DA] bg-[#F5F2EA]/40 p-3.5"
                >
                  <div className="flex items-center gap-3 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-[#477B55]" />
                    <span className="font-medium text-[#252923]">
                      {slot.start_time.slice(0, 5)} — {slot.end_time.slice(0, 5)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSlot(slot.id)}
                    className="text-[#69736B] hover:text-[#B85A50]"
                    aria-label="Remove slot"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
