import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionToken, hashOpaqueToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const token = await getSessionToken();
    if (token) {
      await prisma.session.deleteMany({
        where: { tokenHash: hashOpaqueToken(token) },
      });
    }

    await clearSessionCookie();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Logout failed.", error);
    return NextResponse.json(
      { error: "Logout is temporarily unavailable. Please try again." },
      { status: 500 },
    );
  }
}
