import { NextResponse } from "next/server";
import { revokeAccessToken } from "@/lib/auth";

export async function POST(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (match?.[1]) {
    await revokeAccessToken(match[1].trim());
  }
  return NextResponse.json({ message: "Logged out" });
}
