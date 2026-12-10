import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  const pool = await ensureDatabaseReady();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM products WHERE in_stock = 1 ORDER BY featured DESC, (image LIKE '/storage/%') DESC, name ASC LIMIT 24"
  );
  return NextResponse.json({ products: rows });
}
