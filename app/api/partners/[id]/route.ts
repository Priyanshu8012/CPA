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
      "SELECT * FROM partners WHERE id = ? LIMIT 1",
      [Number(id)]
    );
    if (!rows.length) {
      return NextResponse.json({ error: "Partner not found" }, { status: 404 });
    }
    return NextResponse.json({ partner: rows[0] });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load partner";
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
      logoUrl?: string | null;
      bgColor?: string;
      isActive?: boolean;
    };

    const pool = await ensureDatabaseReady();
    const updates: string[] = [];
    const values: (string | number | null)[] = [];

    if (typeof body.name === "string" && body.name.trim()) {
      updates.push("name = ?");
      values.push(body.name.trim());
    }
    if (body.logoUrl !== undefined) {
      updates.push("logo_url = ?");
      values.push(body.logoUrl?.trim() || null);
    }
    if (typeof body.bgColor === "string" && /^#[0-9a-fA-F]{3,8}$/.test(body.bgColor.trim())) {
      updates.push("bg_color = ?");
      values.push(body.bgColor.trim());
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
      `UPDATE partners SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    return NextResponse.json({ message: "Partner updated" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update partner";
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
    await pool.query("DELETE FROM partners WHERE id = ?", [Number(id)]);
    return NextResponse.json({ message: "Partner deleted" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete partner";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
