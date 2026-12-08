import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM products ORDER BY featured DESC, (image LIKE '/storage/%') DESC, name ASC"
    );
    return NextResponse.json({ products: rows });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load products";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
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
      image?: string;
      hsnCode?: string;
      batchNo?: string;
      expiryDate?: string;
      description?: string;
    };

    if (
      !body.name?.trim() ||
      !body.composition?.trim() ||
      !body.manufacturer?.trim() ||
      !body.category?.trim() ||
      !body.packSize?.trim()
    ) {
      return NextResponse.json(
        { error: "Name, composition, manufacturer, category, and pack size are required." },
        { status: 400 }
      );
    }

    const mrp = Number(body.mrp);
    const ptr = Number(body.ptr);
    if (!Number.isFinite(mrp) || !Number.isFinite(ptr) || mrp <= 0 || ptr <= 0) {
      return NextResponse.json(
        { error: "MRP and PTR must be positive numbers." },
        { status: 400 }
      );
    }

    const id = `cp-${Date.now().toString().slice(-6)}`;
    const pool = await ensureDatabaseReady();

    await pool.query(
      `INSERT INTO products (
        id, name, composition, manufacturer, category, pack_size,
        mrp, ptr, gst_percent, in_stock, image, hsn_code, batch_no, expiry_date, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        body.name.trim(),
        body.composition.trim(),
        body.manufacturer.trim(),
        body.category.trim(),
        body.packSize.trim(),
        mrp,
        ptr,
        Number(body.gstPercent) === 5 ? 5 : 12,
        body.inStock === false ? 0 : 1,
        body.image?.trim() || "/images/products/tablets.jpg",
        body.hsnCode?.trim() || "30049099",
        body.batchNo?.trim() || "CP26NEW",
        body.expiryDate?.trim() || "12/2028",
        body.description?.trim() || "",
      ]
    );

    return NextResponse.json({ id, message: "Product created" }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create product";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
