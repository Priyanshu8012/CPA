import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

const VALID_STATUSES = [
  "Pending",
  "Confirmed",
  "Dispatched",
  "Delivered",
  "Cancelled",
] as const;

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as { status?: string };

    if (
      !body.status ||
      !VALID_STATUSES.includes(body.status as (typeof VALID_STATUSES)[number])
    ) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    await pool.query("UPDATE orders SET status = ? WHERE id = ?", [
      body.status,
      Number(id),
    ]);

    return NextResponse.json({ message: "Order status updated" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update order status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
