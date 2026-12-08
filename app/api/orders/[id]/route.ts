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
      salesmanId?: number | null;
      salesmanName?: string | null;
    };

    const updates: string[] = [];
    const values: (string | number | null)[] = [];

    if (body.status !== undefined) {
      if (
        !VALID_STATUSES.includes(body.status as (typeof VALID_STATUSES)[number])
      ) {
        return NextResponse.json(
          { error: "Invalid order status." },
          { status: 400 }
        );
      }
      updates.push("status = ?");
      values.push(body.status);
    }

    if (body.salesmanId !== undefined) {
      updates.push("salesman_id = ?");
      values.push(body.salesmanId ? Number(body.salesmanId) : null);
    }

    if (body.salesmanName !== undefined) {
      updates.push("salesman_name = ?");
      values.push(body.salesmanName ? String(body.salesmanName).trim() : null);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: "No valid fields to update." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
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
