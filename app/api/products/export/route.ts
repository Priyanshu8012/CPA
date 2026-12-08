import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  const pool = await ensureDatabaseReady();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, composition, manufacturer, category, pack_size, mrp, ptr, gst_percent, in_stock, hsn_code, image FROM products ORDER BY name ASC"
  );
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["id", "name", "composition", "manufacturer", "category", "pack_size", "mrp", "ptr", "gst_percent", "in_stock", "hsn_code", "image"];
  const csv = [
    header.join(","),
    ...rows.map((r) => header.map((h) => esc(r[h])).join(",")),
  ].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="cpa-products.csv"',
    },
  });
}
