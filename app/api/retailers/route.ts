import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady, hashAdminPassword } from "@/lib/db";

export async function GET() {
  try {
    const pool = await ensureDatabaseReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM retailers ORDER BY created_at DESC"
    );
    return NextResponse.json({ retailers: rows });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load retailers";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      pharmacyName?: string;
      contactPerson?: string;
      mobile?: string;
      email?: string;
      drugLicense?: string;
      gstin?: string;
      address?: string;
      password?: string;
    };

    if (
      !body.pharmacyName?.trim() ||
      !body.contactPerson?.trim() ||
      !body.mobile?.trim() ||
      !body.drugLicense?.trim() ||
      !body.address?.trim()
    ) {
      return NextResponse.json(
        { error: "All required KYC fields must be filled." },
        { status: 400 }
      );
    }

    const pool = await ensureDatabaseReady();
    await pool.query(
      `INSERT INTO retailers (
        pharmacy_name, contact_person, mobile, email, drug_license, gstin, address, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        body.pharmacyName.trim(),
        body.contactPerson.trim(),
        body.mobile.trim(),
        body.email?.trim() || null,
        body.drugLicense.trim().toUpperCase(),
        body.gstin?.trim().toUpperCase() || null,
        body.address.trim(),
      ]
    );

    if (body.password && body.password.length >= 6) {
      const userEmail =
        body.email?.trim().toLowerCase() || `${body.mobile.trim()}@retailer.cpa`;
      const passwordHash = hashAdminPassword(body.password);
      await pool.query(
        `INSERT INTO users (
          name, email, phone, role, company_name, address, dl_number, gst_number, password_hash, is_active
        ) VALUES (?, ?, ?, 'retailer', ?, ?, ?, ?, ?, 1)
        ON DUPLICATE KEY UPDATE
          name = VALUES(name),
          phone = VALUES(phone),
          company_name = VALUES(company_name),
          address = VALUES(address),
          dl_number = VALUES(dl_number),
          gst_number = VALUES(gst_number),
          password_hash = VALUES(password_hash)`,
        [
          body.contactPerson.trim(),
          userEmail,
          body.mobile.trim(),
          body.pharmacyName.trim(),
          body.address.trim(),
          body.drugLicense.trim().toUpperCase(),
          body.gstin?.trim().toUpperCase() || null,
          passwordHash,
        ]
      );
    }

    return NextResponse.json({ message: "Retailer registered" }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to register retailer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
