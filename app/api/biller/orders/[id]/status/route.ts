import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = (await req.json()) as {
    billing_status?: string;
    invoice_no?: string;
    status?: string;
  };
  const pool = await ensureDatabaseReady();
  await pool.query(
    "UPDATE orders SET billing_status = COALESCE(?, billing_status), invoice_no = COALESCE(?, invoice_no), status = COALESCE(?, status) WHERE id = ?",
    [body.billing_status ?? null, body.invoice_no ?? null, body.status ?? null, Number(id)]
  );
  return NextResponse.json({ message: "Billing updated" });
}
