import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM products WHERE id = ? LIMIT 1",
      [id]
    );
    if (!rows.length) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product: rows[0] });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      name?: string;
      composition?: string;
      manufacturer?: string;
      category?: string;
      packSize?: string;
      mrp?: number;
      ptr?: number;
      gstPercent?: number;
      inStock?: boolean;
      featured?: boolean;
      image?: string;
      hsnCode?: string;
      batchNo?: string;
      expiryDate?: string;
      schemeOffer?: string | null;
      description?: string;
    };

    const pool = await ensureDatabaseReady();
    const updates: string[] = [];
    const values: (string | number | null)[] = [];

    const mapStr = (col: string, val: string | undefined) => {
      if (typeof val === "string" && val.trim() !== "") {
        updates.push(`${col} = ?`);
        values.push(val.trim());
      }
    };

    mapStr("name", body.name);
    mapStr("composition", body.composition);
    mapStr("manufacturer", body.manufacturer);
    mapStr("category", body.category);
    mapStr("pack_size", body.packSize);
    mapStr("image", body.image);
    mapStr("hsn_code", body.hsnCode);
    mapStr("batch_no", body.batchNo);
    mapStr("expiry_date", body.expiryDate);

    if (typeof body.description === "string") {
      updates.push("description = ?");
      values.push(body.description);
    }
    if (typeof body.mrp === "number" && body.mrp > 0) {
      updates.push("mrp = ?");
      values.push(body.mrp);
    }
    if (typeof body.ptr === "number" && body.ptr > 0) {
      updates.push("ptr = ?");
      values.push(body.ptr);
    }
    if (typeof body.gstPercent === "number") {
      updates.push("gst_percent = ?");
      values.push(body.gstPercent === 5 ? 5 : 12);
    }
    if (typeof body.inStock === "boolean") {
      updates.push("in_stock = ?");
      values.push(body.inStock ? 1 : 0);
    }
    if (typeof body.featured === "boolean") {
      updates.push("featured = ?");
      values.push(body.featured ? 1 : 0);
    }
    if (body.schemeOffer !== undefined) {
      updates.push("scheme_offer = ?");
      values.push(body.schemeOffer);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided to update." },
        { status: 400 }
      );
    }

    values.push(id);
    await pool.query(
      `UPDATE products SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    return NextResponse.json({ message: "Product updated" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const pool = await ensureDatabaseReady();
    await pool.query("DELETE FROM products WHERE id = ?", [id]);
    return NextResponse.json({ message: "Product deleted" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
