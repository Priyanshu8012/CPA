import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  const pool = await ensureDatabaseReady();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM orders ORDER BY id DESC"
  );
  return NextResponse.json({ orders: rows });
}
