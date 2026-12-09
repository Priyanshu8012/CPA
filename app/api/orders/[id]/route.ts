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
    const body = (await req.json()) as {
      status?: string;
      courierName?: string;
      trackingId?: string;
    };

    if (
      body.status &&
      !VALID_STATUSES.includes(body.status as (typeof VALID_STATUSES)[number])
    ) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    const updates: string[] = [];
    const values: unknown[] = [];

    if (body.status) {
      updates.push("status = ?");
      values.push(body.status);
    }
    if (body.courierName !== undefined) {
      updates.push("courier_name = ?");
      values.push(body.courierName.trim() || null);
    }
    if (body.trackingId !== undefined) {
      updates.push("tracking_id = ?");
      values.push(body.trackingId.trim() || null);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: "No fields to update." }, { status: 400 });
    }

    values.push(Number(id));
    await pool.query(
      `UPDATE orders SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    return NextResponse.json({ message: "Order updated" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update order status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
