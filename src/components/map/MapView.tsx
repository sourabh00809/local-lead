"use client";

import { useEffect, useRef, useState } from "react";

const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

declare global {
  interface Window {
    google?: {
      maps?: {
        Map: new (el: HTMLElement, opts: Record<string, unknown>) => {
          fitBounds(bounds: unknown, padding?: number): void;
          setCenter(pos: { lat: number; lng: number }): void;
        };
        Marker: new (opts: Record<string, unknown>) => Record<string, unknown>;
        InfoWindow: new (opts: Record<string, unknown>) => Record<string, unknown> & { open: (map: unknown, marker: unknown) => void };
        Circle: new (opts: Record<string, unknown>) => Record<string, unknown>;
        LatLngBounds: new () => { extend(p: { lat: number; lng: number }): void };
        Geocoder: new () => { geocode(req: { address: string; region?: string }): Promise<{ results?: { geometry: { location: { lat(): number; lng(): number } }; formatted_address: string }[] }> };
        Animation?: { DROP: number };
        SymbolPath?: { CIRCLE: number };
      };
    };
  }
}

let sharedMapsPromise: Promise<void> | null = null;

// ponytail: standard script loader, no polling — script.onload fires after API init
function loadGoogleMaps(): Promise<void> {
  if (window.google?.maps) return Promise.resolve();
  if (sharedMapsPromise) return sharedMapsPromise;

  sharedMapsPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.id = "gmaps-script";
    s.src = `https://maps.googleapis.com/maps/api/js?key=${MAPS_API_KEY}&libraries=geometry`;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { sharedMapsPromise = null; reject(new Error("Failed to load Google Maps")); };
    document.head.appendChild(s);
  });

  return sharedMapsPromise;
}

export interface MapViewProps {
  lat: number;
  lng: number;
  zoom?: number;
  label?: string;
  className?: string;
  serviceAreaMiles?: number;
  businessLat?: number;
  businessLng?: number;
}

export default function MapView({
  lat, lng, zoom = 14, label, className = "",
  serviceAreaMiles, businessLat, businessLng,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<Record<string, unknown> | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!mapRef.current) return;

    let cancelled = false;
    setStatus("loading");
    setErrorMsg("");

    loadGoogleMaps()
      .then(() => {
        if (cancelled || !mapRef.current || !window.google?.maps) return;

        const map = new window.google.maps.Map(mapRef.current, {
          center: { lat, lng },
          zoom,
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          styles: [
            { featureType: "poi", stylers: [{ visibility: "off" }] },
          ],
        });

        const marker = new window.google.maps.Marker({
          position: { lat, lng },
          map,
          title: label || "Customer",
          animation: window.google.maps.Animation?.DROP,
          icon: {
            path: window.google.maps.SymbolPath?.CIRCLE,
            scale: 10,
            fillColor: "#183D32",
            fillOpacity: 1,
            strokeColor: "#F5F2EA",
            strokeWeight: 3,
          },
        });

        if (label) {
          const info = new window.google.maps.InfoWindow({
            content: `<div style="font-size:13px;font-weight:600;padding:2px 4px;color:#252923;">${label}</div>`,
          });
          info.open(map, marker);
        }

        if (serviceAreaMiles && businessLat && businessLng) {
          new window.google.maps.Circle({
            map,
            center: { lat: businessLat, lng: businessLng },
            radius: serviceAreaMiles * 1609.34,
            fillColor: "#426B55",
            fillOpacity: 0.1,
            strokeColor: "#183D32",
            strokeOpacity: 0.35,
            strokeWeight: 1.5,
          });

          new window.google.maps.Marker({
            position: { lat: businessLat, lng: businessLng },
            map,
            title: "Neighbourhood Centre",
            icon: {
              path: window.google.maps.SymbolPath?.CIRCLE,
              scale: 7,
              fillColor: "#D98B55",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            },
          });

          const bounds = new window.google.maps.LatLngBounds();
          bounds.extend({ lat, lng });
          bounds.extend({ lat: businessLat, lng: businessLng });
          map.fitBounds(bounds, 40);
        }

        instanceRef.current = map;
        if (!cancelled) setStatus("ready");
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setStatus("error");
          setErrorMsg(err.message);
        }
      });

    return () => {
      cancelled = true;
      instanceRef.current = null;
    };
  }, [lat, lng, zoom, label, serviceAreaMiles, businessLat, businessLng]);

  return (
    <div className={`relative rounded-xl overflow-hidden border border-border/50 ${className}`} style={{ minHeight: 160 }}>
      {/* Map container — always renders so the Google Map instance stays attached */}
      <div ref={mapRef} className="absolute inset-0" />

      {/* Loading overlay */}
      {status === "loading" && (
        <div className="absolute inset-0 bg-muted/30 flex items-center justify-center z-10">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground animate-spin" />
            Loading map...
          </div>
        </div>
      )}

      {/* Error overlay */}
      {status === "error" && (
        <div className="absolute inset-0 bg-muted/30 flex flex-col items-center justify-center text-center p-6 z-10">
          <div className="text-muted-foreground text-sm mb-1">Map unavailable</div>
          <div className="text-muted-foreground/60 text-xs max-w-xs">{errorMsg}</div>
        </div>
      )}
    </div>
  );
}
