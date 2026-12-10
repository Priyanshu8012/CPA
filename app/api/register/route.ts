import { NextResponse } from "next/server";
import { createAccessToken } from "@/lib/auth";
import { ensureDatabaseReady, hashAdminPassword } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      company_name?: string;
      address?: string;
      dl_number?: string;
      gst_number?: string;
    };

    if (!body.name?.trim() || !body.email?.trim() || !body.password || body.password.length < 6) {
      return NextResponse.json(
        { message: "Name, email, and password (min 6 chars) are required." },
        { status: 422 }
      );
    }

    const pool = await ensureDatabaseReady();
    const passwordHash = hashAdminPassword(body.password);
    const [result] = await pool.query(
      `INSERT INTO users (name, email, phone, role, company_name, address, dl_number, gst_number, password_hash, is_active)
       VALUES (?, ?, ?, 'retailer', ?, ?, ?, ?, ?, 1)`,
      [
        body.name.trim(),
        body.email.trim().toLowerCase(),
        body.phone?.trim() || null,
        body.company_name?.trim() || null,
        body.address?.trim() || null,
        body.dl_number?.trim().toUpperCase() || null,
        body.gst_number?.trim().toUpperCase() || null,
        passwordHash,
      ]
    );
    const insertId = Number((result as { insertId: number }).insertId);
    const token = await createAccessToken(insertId, "user");

    return NextResponse.json(
      {
        token,
        user: {
          id: insertId,
          name: body.name.trim(),
          email: body.email.trim().toLowerCase(),
          phone: body.phone?.trim() || null,
          role: "retailer",
          company_name: body.company_name?.trim() || null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed";
    return NextResponse.json({ message }, { status: 500 });
  }
}
