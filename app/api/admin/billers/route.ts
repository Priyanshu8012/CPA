import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady, hashAdminPassword } from "@/lib/db";

export async function GET() {
  const pool = await ensureDatabaseReady();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, email, phone, is_active FROM users WHERE role = 'biller' ORDER BY name ASC"
  );
  return NextResponse.json({ billers: rows });
}

export async function POST(req: Request) {
  const body = (await req.json()) as {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
  };
  if (!body.name?.trim() || !body.email?.trim() || !body.password) {
    return NextResponse.json(
      { message: "Name, email, and password are required." },
      { status: 422 }
    );
  }
  const pool = await ensureDatabaseReady();
  await pool.query(
    "INSERT INTO users (name, email, phone, role, password_hash, is_active) VALUES (?, ?, ?, 'biller', ?, 1)",
    [
      body.name.trim(),
      body.email.trim().toLowerCase(),
      body.phone?.trim() || null,
      hashAdminPassword(body.password),
    ]
  );
  return NextResponse.json({ message: "Biller created" }, { status: 201 });
}
