import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady, verifyPassword } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      identifier?: string;
      password?: string;
    };

    const identifier = body.identifier?.trim() ?? "";
    const password = body.password ?? "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Mobile/Email and password are required." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    const normalizedEmail = identifier.toLowerCase();

    // 1. Check users table (retailers, billers, salesmen, MRs) by email or phone
    const [userRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, phone, role, company_name, password_hash, is_active FROM users WHERE LOWER(email) = ? OR phone = ? LIMIT 1",
      [normalizedEmail, identifier]
    );

    const user = userRows[0];
    if (user) {
      if (Number(user.is_active) !== 1) {
        return NextResponse.json(
          { error: "Your account is currently disabled. Please contact admin." },
          { status: 403 }
        );
      }

      if (!verifyPassword(password, String(user.password_hash))) {
        return NextResponse.json(
          { error: "Invalid Mobile/Email or password." },
          { status: 401 }
        );
      }

      return NextResponse.json({
        user: {
          id: Number(user.id),
          name: String(user.name),
          email: String(user.email),
          phone: user.phone ? String(user.phone) : null,
          role: String(user.role || "retailer"),
          companyName: user.company_name ? String(user.company_name) : null,
        },
      });
    }

    // 2. Fallback: allow admins to also sign in via /login using their admin credentials
    const [adminRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, password_hash, role, is_active FROM admins WHERE LOWER(email) = ? LIMIT 1",
      [normalizedEmail]
    );

    const admin = adminRows[0];
    if (admin) {
      if (Number(admin.is_active) !== 1) {
        return NextResponse.json(
          { error: "This admin account is disabled." },
          { status: 403 }
        );
      }

      if (!verifyPassword(password, String(admin.password_hash))) {
        return NextResponse.json(
          { error: "Invalid Mobile/Email or password." },
          { status: 401 }
        );
      }

      return NextResponse.json({
        user: {
          id: Number(admin.id),
          name: String(admin.name),
          email: String(admin.email),
          phone: null,
          role: String(admin.role || "Super Admin"),
          companyName: "Chitranshu Pharmaceuticals Agency",
        },
      });
    }

    return NextResponse.json(
      { error: "Invalid Mobile/Email or password." },
      { status: 401 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Authentication error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
