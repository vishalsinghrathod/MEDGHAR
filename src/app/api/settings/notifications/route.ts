import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getPublicNotificationSettings,
  saveNotificationSettings,
  StoredNotificationConfig,
} from "@/lib/notification-config";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getPublicNotificationSettings();
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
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
