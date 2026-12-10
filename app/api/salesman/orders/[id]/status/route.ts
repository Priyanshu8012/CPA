import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = (await req.json()) as { status?: string };
  if (!body.status) {
    return NextResponse.json({ message: "Status is required." }, { status: 422 });
  }
  const pool = await ensureDatabaseReady();
  await pool.query("UPDATE orders SET status = ? WHERE id = ?", [
    body.status,
    Number(id),
  ]);
  return NextResponse.json({ message: "Order status updated" });
}
