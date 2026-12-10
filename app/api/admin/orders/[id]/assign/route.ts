import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = (await req.json()) as { biller_id?: number; salesman_id?: number };
  const pool = await ensureDatabaseReady();

  if (body.biller_id !== undefined) {
    const [bRows] = await pool.query<RowDataPacket[]>(
      "SELECT name FROM users WHERE id = ? LIMIT 1",
      [body.biller_id]
    );
    const billerName = bRows[0]?.name ? String(bRows[0].name) : null;
    await pool.query(
      "UPDATE orders SET biller_id = ?, biller_name = ? WHERE id = ?",
      [body.biller_id || null, billerName, Number(id)]
    );
  }
  if (body.salesman_id !== undefined) {
    const [sRows] = await pool.query<RowDataPacket[]>(
      "SELECT name FROM users WHERE id = ? LIMIT 1",
      [body.salesman_id]
    );
    const salesmanName = sRows[0]?.name ? String(sRows[0].name) : null;
    await pool.query(
      "UPDATE orders SET salesman_id = ?, salesman_name = ? WHERE id = ?",
      [body.salesman_id || null, salesmanName, Number(id)]
    );
  }

  return NextResponse.json({ message: "Order assignment updated" });
}
