import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM divisions ORDER BY name ASC"
    );
    return NextResponse.json({ divisions: rows });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load divisions";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      companyName?: string;
      description?: string;
    };
    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Division name is required." },
        { status: 400 }
      );
    }
    const pool = await ensureDatabaseReady();
    await pool.query(
      "INSERT INTO divisions (company_name, name, description, is_active) VALUES (?, ?, ?, 1)",
      [
        body.companyName?.trim() || null,
        body.name.trim(),
        body.description?.trim() || null,
      ]
    );
    return NextResponse.json({ message: "Division added" }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to add division";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) {
      return NextResponse.json({ error: "Division id is required." }, { status: 400 });
    }
    const pool = await ensureDatabaseReady();
    await pool.query("DELETE FROM divisions WHERE id = ?", [id]);
    return NextResponse.json({ message: "Division deleted" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete division";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
