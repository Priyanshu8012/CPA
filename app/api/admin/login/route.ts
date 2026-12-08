import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady, verifyAdminPassword } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
    };

    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, password_hash, role, is_active FROM admins WHERE email = ? LIMIT 1",
      [email]
    );

    const admin = rows[0];
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid admin email or password." },
        { status: 401 }
      );
    }

    if (Number(admin.is_active) !== 1) {
      return NextResponse.json(
        { error: "This admin account is disabled." },
        { status: 403 }
      );
    }

    const valid = verifyAdminPassword(password, String(admin.password_hash));
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid admin email or password." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      admin: {
        id: Number(admin.id),
        name: String(admin.name),
        email: String(admin.email),
        role: String(admin.role),
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Database authentication error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
