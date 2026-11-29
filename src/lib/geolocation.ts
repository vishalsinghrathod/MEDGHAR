import { GeoLocationData } from "@/types/medicine";

export interface DetectedLocationResult {
  location: GeoLocationData;
  suggestion: {
    addressLine: string;
    locality: string;
    pincode: string;
    displayName: string;
  } | null;
}

export function detectBrowserLocation(): Promise<DetectedLocationResult> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      reject(new Error("Geolocation is not supported by your browser. Please enter your address manually."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        const accuracyMeters = Math.round(position.coords.accuracy);
        const fallbackUrl = `https://maps.google.com/?q=${lat},${lng}`;

        try {
          const res = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
          if (res.ok) {
            const data = (await res.json()) as {
              googleMapsUrl?: string;
              suggestion?: DetectedLocationResult["suggestion"];
            };
            resolve({
              location: {
                lat,
                lng,
                accuracyMeters,
                googleMapsUrl: data.googleMapsUrl || fallbackUrl,
                detectedAddress: data.suggestion?.displayName || undefined,
              },
              suggestion: data.suggestion || null,
            });
            return;
          }
        } catch {
          // Graceful fallback with raw coordinates
        }

        resolve({
          location: {
            lat,
            lng,
            accuracyMeters,
            googleMapsUrl: fallbackUrl,
          },
          suggestion: null,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error("Location permission denied. Please allow location access or type your address manually."));
        } else if (err.code === err.TIMEOUT) {
          reject(new Error("Location request timed out. Please try again or enter your address manually."));
        } else {
          reject(new Error("Unable to detect current location. Please enter your address manually."));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  });
}
