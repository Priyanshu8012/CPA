import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM inquiries ORDER BY created_at DESC"
    );
    return NextResponse.json({ inquiries: rows });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load inquiries";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      message?: string;
    };

    if (!body.name?.trim() || !body.phone?.trim() || !body.message?.trim()) {
      return NextResponse.json(
        { error: "Name, phone, and message are required." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    await pool.query(
      `INSERT INTO inquiries (name, phone, email, message, status) VALUES (?, ?, ?, ?, 'New')`,
      [
        body.name.trim(),
        body.phone.trim(),
        body.email?.trim() || null,
        body.message.trim(),
      ]
    );

    return NextResponse.json({ message: "Inquiry submitted" }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to submit inquiry";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
