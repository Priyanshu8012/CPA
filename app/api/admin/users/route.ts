import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady, hashAdminPassword } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, phone, role, company_name, address, dl_number, gst_number, is_active, created_at FROM users ORDER BY id DESC"
    );
    return NextResponse.json({ users: rows });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load users";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      role?: string;
      companyName?: string;
      password?: string;
    };
    if (!body.name?.trim() || !body.email?.trim() || !body.password || body.password.length < 6) {
      return NextResponse.json(
        { error: "Name, email, and password (min 6 chars) are required." },
        { status: 400 }
      );
    }
    const pool = await ensureDatabaseReady();
    await pool.query(
      `INSERT INTO users (name, email, phone, role, company_name, password_hash, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [
        body.name.trim(),
        body.email.trim().toLowerCase(),
        body.phone?.trim() || null,
        body.role?.trim() || "retailer",
        body.companyName?.trim() || null,
        hashAdminPassword(body.password),
      ]
    );
    return NextResponse.json({ message: "User created" }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create user";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as {
      id?: number;
      isActive?: boolean;
      role?: string;
    };
    if (!body.id) {
      return NextResponse.json({ error: "User id is required." }, { status: 400 });
    }
    const pool = await ensureDatabaseReady();
    const updates: string[] = [];
    const values: (string | number)[] = [];
    if (typeof body.isActive === "boolean") {
      updates.push("is_active = ?");
      values.push(body.isActive ? 1 : 0);
    }
    if (typeof body.role === "string" && body.role.trim()) {
      updates.push("role = ?");
      values.push(body.role.trim());
    }
    if (updates.length === 0) {
      return NextResponse.json({ error: "No updates provided." }, { status: 400 });
    }
    values.push(Number(body.id));
    await pool.query(
      `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
      values
    );
    return NextResponse.json({ message: "User updated" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update user";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
