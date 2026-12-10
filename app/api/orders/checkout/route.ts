import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth";
import { ensureDatabaseReady } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const user = await authenticateRequest(req);
    const body = (await req.json()) as {
      shopName?: string;
      customer_name?: string;
      phone?: string;
      address?: string;
      notes?: string;
      items?: unknown[];
      subtotal?: number;
      gstTotal?: number;
      grandTotal?: number;
      total?: number;
    };

    const shopName = (body.shopName || body.customer_name || user?.company_name || user?.name || "Retailer").trim();
    const phone = (body.phone || user?.phone || "").trim();
    const address = (body.address || "Varanasi").trim();
    const grandTotal = Number(body.grandTotal ?? body.total ?? 0);
    const subtotal = Number(body.subtotal ?? Math.round((grandTotal / 1.12) * 100) / 100);
    const gstTotal = Number(body.gstTotal ?? Math.round((grandTotal - subtotal) * 100) / 100);
    const items = Array.isArray(body.items) ? body.items : [];
    const orderRef = `CPA-${Date.now().toString().slice(-6)}`;

    const pool = await ensureDatabaseReady();
    const [res] = await pool.query(
      `INSERT INTO orders (order_ref, shop_name, phone, address, notes, subtotal, gst_total, grand_total, status, items_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`,
      [orderRef, shopName, phone, address, body.notes || null, subtotal, gstTotal, grandTotal, JSON.stringify(items)]
    );
    const id = Number((res as { insertId: number }).insertId);

    return NextResponse.json({ id, order_ref: orderRef, status: "Pending" }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    return NextResponse.json({ message }, { status: 500 });
  }
}
