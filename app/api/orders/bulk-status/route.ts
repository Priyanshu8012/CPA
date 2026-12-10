import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

const VALID_STATUSES = new Set([
  "Pending",
  "Confirmed",
  "Dispatched",
  "Delivered",
  "Cancelled",
]);

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { ids?: number[]; status?: string };
    const ids = Array.isArray(body.ids)
      ? body.ids.map(Number).filter((n) => Number.isFinite(n) && n > 0)
      : [];
    const status = body.status ?? "";
    if (ids.length === 0 || !VALID_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "Select orders and a valid status." },
        { status: 400 }
      );
    }
    const pool = await ensureDatabaseReady();
    const placeholders = ids.map(() => "?").join(",");
    await pool.query(
      `UPDATE orders SET status = ? WHERE id IN (${placeholders})`,
      [status, ...ids]
    );
    return NextResponse.json({ message: `Updated ${ids.length} order(s) to ${status}` });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Bulk update failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
