import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

const VALID_STATUSES = ["New", "Contacted", "Closed"] as const;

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
        { error: "Invalid inquiry status." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    await pool.query("UPDATE inquiries SET status = ? WHERE id = ?", [
      body.status,
      Number(id),
    ]);

    return NextResponse.json({ message: "Inquiry status updated" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update inquiry status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
