import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import {
  checkAuthRateLimit,
  hashPassword,
  issueSession,
  normalizeEmail,
  normalizePhone,
  normalizeUsername,
  publicUser,
  setSessionCookie,
  validPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    if (await checkAuthRateLimit(request, "register", 5)) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "A JSON request body is required." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
    const username = typeof input.username === "string" ? normalizeUsername(input.username) : "";
    const email = typeof input.email === "string" ? normalizeEmail(input.email) : "";
    const phone = typeof input.phone === "string" ? normalizePhone(input.phone) : "";
    const country = typeof input.country === "string" ? input.country.trim() : "";
    const password = typeof input.password === "string" ? input.password : "";
    const gender = input.gender;

    if (
      fullName.length < 2 ||
      fullName.length > 80 ||
      !/^[a-z0-9._]{3,24}$/.test(username) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      !/^\+?[0-9]{7,20}$/.test(phone) ||
      country.length < 2 ||
      country.length > 80 ||
      (gender !== "MALE" && gender !== "FEMALE") ||
      !validPassword(password) ||
      input.termsAccepted !== true
    ) {
      return NextResponse.json(
        { error: "Please check your details, password and acceptance of the terms." },
        { status: 400 },
      );
    }

    const passwordHash = await hashPassword(password);
    const result = await prisma.$transaction(async (transaction) => {
      const user = await transaction.user.create({
        data: {
          fullName,
          username,
          email,
          phone,
          gender,
          country,
          passwordHash,
          termsAcceptedAt: new Date(),
        },
      });
      const session = await issueSession(user.id, true, transaction);
      return { user, session };
    });

    await setSessionCookie(result.session.token, result.session.expiresAt);
    return NextResponse.json({ user: publicUser(result.user) }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "That username, email or phone number is already registered." },
        { status: 409 },
      );
    }

    console.error("Registration failed.", error);
    return NextResponse.json(
      { error: "Registration is temporarily unavailable. Please try again." },
      { status: 500 },
    );
  }
}
