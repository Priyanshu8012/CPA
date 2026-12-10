import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  const pool = await ensureDatabaseReady();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, email, phone, company_name, address, dl_number, gst_number, is_active FROM users WHERE role = 'retailer' ORDER BY name ASC"
  );
  return NextResponse.json({ retailers: rows });
}
