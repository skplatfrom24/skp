import { NextResponse } from "next/server";
import {
  checkAuthRateLimit,
  issueSession,
  normalizeEmail,
  normalizePhone,
  normalizeUsername,
  publicUser,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DUMMY_HASH = `scrypt$${Buffer.alloc(16).toString("base64url")}$${Buffer.alloc(64).toString("base64url")}`;

export async function POST(request: Request) {
  try {
    if (await checkAuthRateLimit(request, "login", 8)) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "A JSON request body is required." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const identifier = typeof input.identifier === "string" ? input.identifier.trim() : "";
    const password = typeof input.password === "string" ? input.password : "";
    const remember = input.remember === true;

    if (!identifier || identifier.length > 254 || !validLoginPassword(password)) {
      return NextResponse.json({ error: "Invalid username or password." }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: normalizeEmail(identifier) },
          { username: normalizeUsername(identifier) },
          { phone: normalizePhone(identifier) },
        ],
      },
    });
    const passwordMatches = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !passwordMatches || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }

    const session = await issueSession(user.id, remember);
    await setSessionCookie(session.token, session.expiresAt);
    return NextResponse.json({ user: publicUser(user) });
  } catch (error) {
    console.error("Login failed.", error);
    return NextResponse.json(
      { error: "Login is temporarily unavailable. Please try again." },
      { status: 500 },
    );
  }
}

function validLoginPassword(value: string): boolean {
  return value.length >= 8 && value.length <= 128;
}
