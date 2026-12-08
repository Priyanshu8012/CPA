import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await authenticateRequest(req);
  if (!user) {
    return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
  }
  return NextResponse.json({ user });
}
