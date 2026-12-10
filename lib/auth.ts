import crypto from "node:crypto";
import { type RowDataPacket } from "mysql2/promise";
import { ensureDatabaseReady } from "@/lib/db";

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  company_name: string | null;
  is_active: number;
}

export async function createAccessToken(
  userId: number,
  userType: "user" | "admin" = "user"
): Promise<string> {
  const pool = await ensureDatabaseReady();
  const plainToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(plainToken).digest("hex");
  await pool.query(
    "INSERT INTO api_tokens (user_id, user_type, token_hash) VALUES (?, ?, ?)",
    [userId, userType, tokenHash]
  );
  return plainToken;
}

export async function revokeAccessToken(plainToken: string): Promise<void> {
  const pool = await ensureDatabaseReady();
  const tokenHash = crypto.createHash("sha256").update(plainToken).digest("hex");
  await pool.query("DELETE FROM api_tokens WHERE token_hash = ?", [tokenHash]);
}

export async function authenticateRequest(req: Request): Promise<ApiUser | null> {
  const auth = req.headers.get("authorization") ?? "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match?.[1]) return null;

  const tokenHash = crypto
    .createHash("sha256")
    .update(match[1].trim())
    .digest("hex");

  const pool = await ensureDatabaseReady();
  const [tokenRows] = await pool.query<RowDataPacket[]>(
    "SELECT user_id, user_type FROM api_tokens WHERE token_hash = ? LIMIT 1",
    [tokenHash]
  );
  const t = tokenRows[0];
  if (!t) return null;

  if (t.user_type === "admin") {
    const [admins] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, role, is_active FROM admins WHERE id = ? LIMIT 1",
      [t.user_id]
    );
    const a = admins[0];
    if (!a || Number(a.is_active) !== 1) return null;
    return {
      id: Number(a.id),
      name: String(a.name),
      email: String(a.email),
      phone: null,
      role: "admin",
      company_name: "Chitranshu Pharmaceuticals Agency",
      is_active: 1,
    };
  }

  const [users] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, email, phone, role, company_name, is_active FROM users WHERE id = ? LIMIT 1",
    [t.user_id]
  );
  const u = users[0];
  if (!u || Number(u.is_active) !== 1) return null;
  return {
    id: Number(u.id),
    name: String(u.name),
    email: String(u.email),
    phone: u.phone ? String(u.phone) : null,
    role: String(u.role || "retailer"),
    company_name: u.company_name ? String(u.company_name) : null,
    is_active: Number(u.is_active),
  };
}
