import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET(req: Request) {
  const user = await authenticateRequest(req);
  const pool = await ensureDatabaseReady();
  if (user) {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM orders WHERE placed_by_id = ? ORDER BY id DESC",
      [user.id]
    );
    return NextResponse.json({ orders: rows });
  }
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM orders ORDER BY id DESC LIMIT 50"
  );
  return NextResponse.json({ orders: rows });
}

export async function POST(req: Request) {
  const user = await authenticateRequest(req);
  const body = (await req.json()) as {
    shopName?: string;
    customer_name?: string;
    phone?: string;
    address?: string;
    notes?: string;
    items?: unknown[];
    total?: number;
  };
  const grandTotal = Number(body.total ?? 0);
  const subtotal = Math.round((grandTotal / 1.12) * 100) / 100;
  const gstTotal = Math.round((grandTotal - subtotal) * 100) / 100;
  const orderRef = `CPA-${Date.now().toString().slice(-6)}`;
  const pool = await ensureDatabaseReady();
  const [res] = await pool.query(
    `INSERT INTO orders (order_ref, shop_name, phone, address, notes, subtotal, gst_total, grand_total, status, items_json, placed_by_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)`,
    [
      orderRef,
      (body.shopName || body.customer_name || "MR Order").trim(),
      (body.phone || "").trim(),
      (body.address || "Varanasi").trim(),
      body.notes || (user ? `Placed by MR: ${user.name}` : null),
      subtotal,
      gstTotal,
      grandTotal,
      JSON.stringify(Array.isArray(body.items) ? body.items : []),
      user?.id ?? null,
    ]
  );
  return NextResponse.json(
    { id: Number((res as { insertId: number }).insertId), order_ref: orderRef },
    { status: 201 }
  );
}
