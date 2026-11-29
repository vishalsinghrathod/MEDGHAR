import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return NextResponse.json({ error: "Valid lat and lng query parameters are required." }, { status: 400 });
  }

  const googleMapsUrl = `https://maps.google.com/?q=${lat},${lng}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&addressdetails=1`,
      {
        headers: {
          "User-Agent": "MEDGHAR-LocalPharmacy/1.0",
          Accept: "application/json",
        },
        signal: controller.signal,
      }
    );
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json({ googleMapsUrl, suggestion: null });
    }

    const data = (await res.json()) as {
      display_name?: string;
      address?: {
        house_number?: string;
        road?: string;
        neighbourhood?: string;
        suburb?: string;
        city_district?: string;
        town?: string;
        city?: string;
        state_district?: string;
        postcode?: string;
      };
    };

    const addr = data.address || {};
    const streetParts = [addr.house_number, addr.road].filter(Boolean).join(" ").trim();
    const localityParts = [
      addr.neighbourhood || addr.suburb || addr.city_district,
      addr.city || addr.town || addr.state_district,
    ]
      .filter(Boolean)
      .join(", ");

    return NextResponse.json({
      googleMapsUrl,
      suggestion: {
        addressLine: streetParts || data.display_name?.split(",").slice(0, 2).join(",").trim() || "",
        locality: localityParts || "",
        pincode: addr.postcode || "",
        displayName: data.display_name || "",
      },
    });
  } catch {
    return NextResponse.json({ googleMapsUrl, suggestion: null });
  }
}
