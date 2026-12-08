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
      "SELECT * FROM banners WHERE id = ? LIMIT 1",
      [Number(id)]
    );
    if (!rows.length) {
      return NextResponse.json({ error: "Banner not found" }, { status: 404 });
    }
    return NextResponse.json({ banner: rows[0] });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load banner";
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
      image?: string;
      badge?: string;
      titlePrefix?: string;
      titleHighlight?: string;
      titleSuffix?: string;
      description?: string;
      primaryCtaLabel?: string;
      primaryCtaHref?: string;
      secondaryCtaLabel?: string;
      secondaryCtaHref?: string;
      shortLabel?: string;
      sortOrder?: number;
      isActive?: boolean;
    };

    const pool = await ensureDatabaseReady();
    const updates: string[] = [];
    const values: (string | number)[] = [];

    const mapField = (col: string, val: string | undefined) => {
      if (typeof val === "string") {
        updates.push(`${col} = ?`);
        values.push(val);
      }
    };

    mapField("image", body.image);
    mapField("badge", body.badge);
    mapField("title_prefix", body.titlePrefix);
    mapField("title_highlight", body.titleHighlight);
    mapField("title_suffix", body.titleSuffix);
    mapField("description", body.description);
    mapField("primary_cta_label", body.primaryCtaLabel);
    mapField("primary_cta_href", body.primaryCtaHref);
    mapField("secondary_cta_label", body.secondaryCtaLabel);
    mapField("secondary_cta_href", body.secondaryCtaHref);
    mapField("short_label", body.shortLabel);

    if (typeof body.sortOrder === "number") {
      updates.push("sort_order = ?");
      values.push(body.sortOrder);
    }
    if (typeof body.isActive === "boolean") {
      updates.push("is_active = ?");
      values.push(body.isActive ? 1 : 0);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(Number(id));
    await pool.query(
      `UPDATE banners SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    return NextResponse.json({ message: "Banner updated" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update banner";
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
    await pool.query("DELETE FROM banners WHERE id = ?", [Number(id)]);
    return NextResponse.json({ message: "Banner deleted" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete banner";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
