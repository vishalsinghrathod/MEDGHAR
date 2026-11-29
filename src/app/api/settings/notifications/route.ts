import { NextResponse } from "next/server";
import {
  getPublicNotificationSettings,
  saveNotificationSettings,
  StoredNotificationConfig,
} from "@/lib/notification-config";

export async function GET() {
  const settings = await getPublicNotificationSettings();
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as StoredNotificationConfig;
    const settings = await saveNotificationSettings(body);
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json(
      { error: "Failed to save notification settings." },
      { status: 500 }
    );
  }
}
