import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM partners ORDER BY name ASC"
    );
    return NextResponse.json({ partners: rows });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load partners";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      logoUrl?: string;
    };

    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Partner name is required." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    await pool.query(
      "INSERT INTO partners (name, logo_url, is_active) VALUES (?, ?, 1)",
      [body.name.trim(), body.logoUrl?.trim() || null]
    );

    return NextResponse.json({ message: "Partner added" }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to add partner";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
