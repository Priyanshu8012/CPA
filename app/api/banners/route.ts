import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM banners ORDER BY sort_order ASC, id ASC"
    );
    return NextResponse.json({ banners: rows });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load banners";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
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
    };

    if (!body.image?.trim() || !body.shortLabel?.trim()) {
      return NextResponse.json(
        { error: "Image path and short label are required." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    await pool.query(
      `INSERT INTO banners (
        image, badge, title_prefix, title_highlight, title_suffix,
        description, primary_cta_label, primary_cta_href,
        secondary_cta_label, secondary_cta_href, short_label, sort_order, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        body.image.trim(),
        body.badge?.trim() || "Chitranshu Pharmaceuticals",
        body.titlePrefix ?? "",
        body.titleHighlight ?? "",
        body.titleSuffix ?? "",
        body.description?.trim() || "",
        body.primaryCtaLabel?.trim() || "Browse Products",
        body.primaryCtaHref?.trim() || "/products",
        body.secondaryCtaLabel?.trim() || "Contact Us",
        body.secondaryCtaHref?.trim() || "/about",
        body.shortLabel.trim(),
        Number(body.sortOrder ?? 10),
      ]
    );

    return NextResponse.json({ message: "Banner created" }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create banner";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
