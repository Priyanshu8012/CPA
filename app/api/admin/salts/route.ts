import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM salts ORDER BY name ASC"
    );
    return NextResponse.json({ salts: rows });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load salts";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      description?: string;
    };
    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Salt name is required." },
        { status: 400 }
      );
    }
    const pool = await ensureDatabaseReady();
    await pool.query(
      "INSERT INTO salts (name, description) VALUES (?, ?)",
      [body.name.trim(), body.description?.trim() || null]
    );
    return NextResponse.json({ message: "Salt added" }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to add salt";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) {
      return NextResponse.json({ error: "Salt id is required." }, { status: 400 });
    }
    const pool = await ensureDatabaseReady();
    await pool.query("DELETE FROM salts WHERE id = ?", [id]);
    return NextResponse.json({ message: "Salt deleted" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete salt";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
