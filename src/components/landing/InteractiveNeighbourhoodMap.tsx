"use client";

import { useState } from "react";
import { MapPin, CheckCircle2, Navigation } from "lucide-react";

interface SamplePro {
  id: string;
  name: string;
  category: string;
  distanceKm: number;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  status: "Available" | "In neighbourhood";
  rate: string;
}

const SAMPLE_PROS: SamplePro[] = [
  {
    id: "1",
    name: "Arjun M.",
    category: "Plumbing",
    distanceKm: 0.4,
    x: 34,
    y: 32,
    status: "Available",
    rate: "₹450/hr",
  },
  {
    id: "2",
    name: "Kavita R.",
    category: "Home cleaning",
    distanceKm: 0.8,
    x: 68,
    y: 28,
    status: "Available",
    rate: "₹350/hr",
  },
  {
    id: "3",
    name: "Vikram S.",
    category: "Electrical",
    distanceKm: 1.4,
    x: 73,
    y: 66,
    status: "Available",
    rate: "₹500/hr",
  },
  {
    id: "4",
    name: "Meena D.",
    category: "Gardening",
    distanceKm: 2.1,
    x: 24,
    y: 71,
    status: "In neighbourhood",
    rate: "₹400/hr",
  },
];

export function InteractiveNeighbourhoodMap() {
  const [selectedId, setSelectedId] = useState<string>("1");
  const [userArea, setUserArea] = useState<string>("Illustrative neighbourhood");
  const [locating, setLocating] = useState(false);

  const selected = SAMPLE_PROS.find((p) => p.id === selectedId) || SAMPLE_PROS[0];

  const handleLocate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserArea(
          `Near ${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`
        );
        setLocating(false);
      },
      () => {
        setUserArea("Illustrative neighbourhood");
        setLocating(false);
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#DFE3DA] bg-white shadow-xs">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-[#DFE3DA] bg-[#ECEFE7]/60 px-5 py-3.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#477B55]" />
          <span className="truncate text-xs font-medium text-[#252923]">
            {userArea}
          </span>
          <span className="hidden sm:inline-flex rounded-full bg-white px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-[#69736B] border border-[#DFE3DA]">
            Example view
          </span>
        </div>
        <button
          type="button"
          onClick={handleLocate}
          disabled={locating}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DFE3DA] bg-white px-3 py-1 text-[11px] font-medium text-[#183D32] transition-colors hover:bg-[#ECEFE7]"
        >
          <Navigation className="h-3 w-3" />
          {locating ? "Locating..." : "Use my area"}
        </button>
      </div>

      {/* Map Canvas */}
      <div className="relative aspect-[4/3] w-full bg-[#ECEFE7]/45 overflow-hidden">
        {/* Subtle neighbourhood street grid */}
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Soft park/block shapes */}
          <rect x="28" y="26" width="84" height="58" rx="8" fill="#DFE3DA" fillOpacity="0.45" />
          <rect x="276" y="196" width="96" height="72" rx="10" fill="#A9B9A5" fillOpacity="0.22" />
          <rect x="132" y="210" width="110" height="52" rx="8" fill="#DFE3DA" fillOpacity="0.35" />

          {/* Neighbourhood streets */}
          <g stroke="#DFE3DA" strokeWidth="1.5">
            <line x1="0" y1="95" x2="400" y2="95" />
            <line x1="0" y1="192" x2="400" y2="192" />
            <line x1="120" y1="0" x2="120" y2="300" />
            <line x1="262" y1="0" x2="262" y2="300" />
          </g>

          {/* Concentric proximity rings around customer (200, 150) */}
          <circle
            cx="200"
            cy="150"
            r="128"
            fill="none"
            stroke="#426B55"
            strokeOpacity="0.2"
            strokeWidth="1.2"
            strokeDasharray="5 5"
          />
          <circle
            cx="200"
            cy="150"
            r="80"
            fill="#A9B9A5"
            fillOpacity="0.08"
            stroke="#426B55"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          <circle
            cx="200"
            cy="150"
            r="38"
            fill="#183D32"
            fillOpacity="0.06"
            stroke="#183D32"
            strokeOpacity="0.25"
            strokeWidth="1"
          />

          {/* Subtle connection lines from centre to nearby professionals */}
          {SAMPLE_PROS.map((pro) => {
            const isSelected = pro.id === selected.id;
            return (
              <line
                key={pro.id}
                x1="200"
                y1="150"
                x2={(pro.x / 100) * 400}
                y2={(pro.y / 100) * 300}
                stroke={isSelected ? "#D98B55" : "#426B55"}
                strokeWidth={isSelected ? "2" : "1.2"}
                strokeOpacity={isSelected ? "0.85" : "0.28"}
                strokeDasharray={isSelected ? undefined : "4 4"}
                className="transition-all duration-300"
              />
            );
          })}
        </svg>

        {/* Centre: Customer Home Marker */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
          aria-label="Your neighbourhood centre"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#183D32] text-[#F5F2EA] shadow-md">
            <MapPin className="h-4 w-4" />
          </span>
          <span className="mt-1 rounded-full bg-[#183D32] px-2 py-0.5 text-[10px] font-medium text-[#F5F2EA] shadow-xs">
            You
          </span>
        </div>

        {/* Interactive Worker Pins */}
        {SAMPLE_PROS.map((pro) => {
          const isSelected = pro.id === selected.id;
          return (
            <button
              key={pro.id}
              type="button"
              onClick={() => setSelectedId(pro.id)}
              style={{ left: `${pro.x}%`, top: `${pro.y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center focus:outline-none"
            >
              <span
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-sm transition-all duration-200 ${
                  isSelected
                    ? "scale-105 border-[#183D32] bg-[#183D32] text-[#F5F2EA]"
                    : "border-[#DFE3DA] bg-white text-[#252923] hover:border-[#426B55]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isSelected ? "bg-[#D98B55]" : "bg-[#477B55]"
                  }`}
                />
                <span>{pro.category}</span>
                <span className="font-mono text-[10px] opacity-75">
                  {pro.distanceKm} km
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Worker Preview Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFE3DA] bg-white px-5 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ECEFE7] font-semibold text-sm text-[#183D32]">
            {selected.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-sm font-semibold text-[#252923]">
                {selected.name}
              </p>
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#477B55]" />
            </div>
            <p className="text-xs text-[#69736B]">
              {selected.category} · {selected.distanceKm} km away · {selected.rate}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECEFE7] px-3 py-1 text-[11px] font-medium text-[#183D32]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#477B55]" />
          {selected.status}
        </span>
      </div>
    </div>
  );
}

export function InteractiveRadiusExplorer() {
  const [radiusKm, setRadiusKm] = useState<number>(1.5);

  const prosInRadius = SAMPLE_PROS.filter((p) => p.distanceKm <= radiusKm);

  return (
    <div className="rounded-3xl border border-[#DFE3DA] bg-white p-6 sm:p-8 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#426B55]">
            Interactive radius preview
          </p>
          <p className="mt-1 text-lg font-semibold text-[#252923]">
            Within {radiusKm.toFixed(1)} km straight-line radius
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-[#ECEFE7] p-1">
          {[0.5, 1.5, 3.0].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setRadiusKm(val)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                radiusKm === val
                  ? "bg-[#183D32] text-[#F5F2EA]"
                  : "text-[#69736B] hover:text-[#252923]"
              }`}
            >
              {val} km
            </button>
          ))}
        </div>
      </div>

      {/* Visual concentric rings + matched list */}
      <div className="mt-6 grid gap-6 sm:grid-cols-[0.9fr_1.1fr] items-center">
        <div className="relative mx-auto flex h-48 w-48 items-center justify-center">
          <div
            className="absolute rounded-full border border-dashed border-[#A9B9A5] transition-all duration-300"
            style={{ width: "100%", height: "100%" }}
          />
          <div
            className="absolute rounded-full bg-[#ECEFE7] border border-[#426B55]/30 transition-all duration-300"
            style={{
              width: `${Math.min(100, (radiusKm / 3.0) * 100)}%`,
              height: `${Math.min(100, (radiusKm / 3.0) * 100)}%`,
            }}
          />
          <div className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#183D32] text-[#F5F2EA] shadow-sm">
            <MapPin className="h-4 w-4" />
          </div>
          <span className="absolute bottom-2 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-mono text-[#69736B] border border-[#DFE3DA]">
            {prosInRadius.length} example match{prosInRadius.length === 1 ? "" : "es"}
          </span>
        </div>

        <div className="space-y-2.5">
          {prosInRadius.map((pro) => (
            <div
              key={pro.id}
              className="flex items-center justify-between rounded-xl border border-[#DFE3DA] bg-[#F5F2EA]/50 px-3.5 py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-[#252923]">
                  {pro.name} · <span className="text-[#426B55]">{pro.category}</span>
                </p>
                <p className="text-xs text-[#69736B]">{pro.rate}</p>
              </div>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-mono text-[#183D32] border border-[#DFE3DA]">
                {pro.distanceKm} km
              </span>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-[11px] text-[#69736B]">
        Illustrative example. Live searches match straight-line distance via our backend radius filter; actual street travel distance may vary.
      </p>
    </div>
  );
}

