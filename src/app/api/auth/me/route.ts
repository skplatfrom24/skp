import { NextResponse } from "next/server";
import { getCurrentUser, publicUser } from "@/lib/auth";

export async function GET(request: Request) {
  const sessionCookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("skp_session="));
  const token = sessionCookie?.slice("skp_session=".length) ?? "";

  try {
    const user = await getCurrentUser(token);
    if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

    return NextResponse.json({ user: publicUser(user) });
  } catch (error) {
    console.error("Session lookup failed.", error);
    return NextResponse.json(
      { error: "Account information is temporarily unavailable." },
      { status: 500 },
    );
  }
}
