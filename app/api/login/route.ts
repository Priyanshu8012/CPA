import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { createAccessToken } from "@/lib/auth";
import { ensureDatabaseReady, verifyPassword } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      phone?: string;
      identifier?: string;
      password?: string;
    };
    const identifier = (body.identifier || body.email || body.phone || "").trim();
    const password = body.password ?? "";

    if (!identifier || !password) {
      return NextResponse.json(
        { message: "Email/phone and password are required." },
        { status: 422 }
      );
    }

    const pool = await ensureDatabaseReady();
    const lower = identifier.toLowerCase();

    const [users] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE LOWER(email) = ? OR phone = ? LIMIT 1",
      [lower, identifier]
    );
    const u = users[0];
    if (u) {
      if (Number(u.is_active) !== 1) {
        return NextResponse.json({ message: "Account is disabled." }, { status: 403 });
      }
      if (!verifyPassword(password, String(u.password_hash))) {
        return NextResponse.json({ message: "Invalid credentials." }, { status: 401 });
      }
      const token = await createAccessToken(Number(u.id), "user");
      return NextResponse.json({
        token,
        user: {
          id: Number(u.id),
          name: String(u.name),
          email: String(u.email),
          phone: u.phone ? String(u.phone) : null,
          role: String(u.role || "retailer"),
          company_name: u.company_name ? String(u.company_name) : null,
        },
      });
    }

    const [admins] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM admins WHERE LOWER(email) = ? LIMIT 1",
      [lower]
    );
    const a = admins[0];
    if (a && Number(a.is_active) === 1 && verifyPassword(password, String(a.password_hash))) {
      const token = await createAccessToken(Number(a.id), "admin");
      return NextResponse.json({
        token,
        user: {
          id: Number(a.id),
          name: String(a.name),
          email: String(a.email),
          phone: null,
          role: "admin",
          company_name: "Chitranshu Pharmaceuticals Agency",
        },
      });
    }

    return NextResponse.json({ message: "Invalid credentials." }, { status: 401 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Login failed";
    return NextResponse.json({ message }, { status: 500 });
  }
}
