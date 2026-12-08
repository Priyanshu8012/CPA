import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM orders ORDER BY created_at DESC"
    );
    return NextResponse.json({ orders: rows });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load orders";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      orderRef?: string;
      shopName?: string;
      phone?: string;
      address?: string;
      notes?: string;
      subtotal?: number;
      gstTotal?: number;
      grandTotal?: number;
      items?: unknown[];
    };

    if (
      !body.shopName?.trim() ||
      !body.phone?.trim() ||
      !body.address?.trim() ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return NextResponse.json(
        { error: "Shop name, phone, address, and cart items are required." },
        { status: 400 }
      );
    }

    const orderRef =
      body.orderRef?.trim() || `CP-${Math.floor(100000 + Math.random() * 900000)}`;
    const pool = await ensureDatabaseReady();

    await pool.query(
      `INSERT INTO orders (
        order_ref, shop_name, phone, address, notes,
        subtotal, gst_total, grand_total, status, items_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`,
      [
        orderRef,
        body.shopName.trim(),
        body.phone.trim(),
        body.address.trim(),
        body.notes?.trim() ?? "",
        Number(body.subtotal ?? 0),
        Number(body.gstTotal ?? 0),
        Number(body.grandTotal ?? 0),
        JSON.stringify(body.items),
      ]
    );

    return NextResponse.json({ orderRef, message: "Order saved" }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
