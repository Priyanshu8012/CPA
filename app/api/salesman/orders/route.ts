import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET(req: Request) {
  const user = await authenticateRequest(req);
  const pool = await ensureDatabaseReady();
  if (user && user.role === "salesman") {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM orders WHERE salesman_id = ? OR salesman_id IS NULL ORDER BY id DESC",
      [user.id]
    );
    return NextResponse.json({ orders: rows });
  }
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM orders ORDER BY id DESC"
  );
  return NextResponse.json({ orders: rows });
}
