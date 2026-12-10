import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  const pool = await ensureDatabaseReady();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, email, phone, company_name, address, dl_number, gst_number FROM users WHERE role = 'retailer' AND is_active = 1 ORDER BY name ASC"
  );
  return NextResponse.json({ stores: rows });
}
