const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

// ponytail: standard script loader, no polling
function loadGoogleMaps(): Promise<void> {
  if (window.google?.maps) return Promise.resolve();
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${MAPS_API_KEY}&loading=async`;
    s.async = true;
    s.onload = () => resolve();
    document.head.appendChild(s);
  });
}

/** Geocode an address string to lat/lng using Google Maps Geocoding API. */
export async function geocodeAddress(address: string): Promise<{ lat: number; lng: number; display_name: string } | null> {
  try {
    await loadGoogleMaps();
    if (!window.google?.maps) return null;

    const geocoder = new window.google.maps.Geocoder();
    const result = await geocoder.geocode({ address, region: "us" });
    if (!result.results?.length) return null;

    const r = result.results[0];
    return {
      lat: r.geometry.location.lat(),
      lng: r.geometry.location.lng(),
      display_name: r.formatted_address,
    };
  } catch (err) {
    console.warn("Geocoding failed — check that billing is enabled in Google Cloud Console:", err);
    return null;
  }
}


