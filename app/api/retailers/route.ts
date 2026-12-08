import { type RowDataPacket } from "mysql2/promise";
import { NextResponse } from "next/server";
import { ensureDatabaseReady } from "@/lib/db";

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

    return NextResponse.json({ message: "Retailer registered" }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to register retailer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
