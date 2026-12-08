import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { DEFAULT_SITE_SETTINGS, ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT setting_key, setting_value FROM site_settings"
    );

    const settings: Record<string, string> = { ...DEFAULT_SITE_SETTINGS };
    for (const r of rows) {
      settings[String(r.setting_key)] = String(r.setting_value);
    }

    return NextResponse.json({ settings });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load settings";
    return NextResponse.json(
      { settings: DEFAULT_SITE_SETTINGS, error: message },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as { settings?: Record<string, string> };
    if (!body.settings || typeof body.settings !== "object") {
      return NextResponse.json(
        { error: "Invalid settings payload." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    for (const [key, val] of Object.entries(body.settings)) {
      if (typeof val === "string") {
        await pool.query(
          `INSERT INTO site_settings (setting_key, setting_value)
           VALUES (?, ?)
           ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
          [key, val]
        );
      }
    }

    return NextResponse.json({ message: "Site settings saved" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update settings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
