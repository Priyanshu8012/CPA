import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

const VALID_STATUSES = ["Pending", "Verified", "Rejected", "Blocked"] as const;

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
        { error: "Invalid retailer status." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    await pool.query("UPDATE retailers SET status = ? WHERE id = ?", [
      body.status,
      Number(id),
    ]);

    return NextResponse.json({ message: "Retailer status updated" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update retailer status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
