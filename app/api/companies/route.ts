import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  const pool = await ensureDatabaseReady();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, logo_url AS logo, bg_color, is_active FROM partners WHERE is_active = 1 ORDER BY name ASC"
  );
  return NextResponse.json({ companies: rows });
}
