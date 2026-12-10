import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth";
import { ensureDatabaseReady } from "@/lib/db";

export async function POST(req: Request) {
  const user = await authenticateRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
  }
  const body = (await req.json()) as { token?: string; platform?: string };
  if (!body.token?.trim()) {
    return NextResponse.json({ message: "Device token is required." }, { status: 422 });
  }
  const pool = await ensureDatabaseReady();
  await pool.query(
    `INSERT INTO device_tokens (user_id, token, platform) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), platform = VALUES(platform)`,
    [user.id, body.token.trim(), body.platform?.trim() || "android"]
  );
  return NextResponse.json({ message: "Device token saved" });
}

export async function DELETE(req: Request) {
  const user = await authenticateRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { token?: string };
  const pool = await ensureDatabaseReady();
  if (body.token?.trim()) {
    await pool.query("DELETE FROM device_tokens WHERE user_id = ? AND token = ?", [
      user.id,
      body.token.trim(),
    ]);
  } else {
    await pool.query("DELETE FROM device_tokens WHERE user_id = ?", [user.id]);
  }
  return NextResponse.json({ message: "Device token removed" });
}
