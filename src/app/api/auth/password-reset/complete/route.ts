import { NextResponse } from "next/server";
import { checkAuthRateLimit, hashOpaqueToken, hashPassword, validPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    if (await checkAuthRateLimit(request, "password-reset-complete", 5)) {
      return NextResponse.json(
        { error: "Too many attempts. Please request a new reset link later." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "A JSON request body is required." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const token = typeof input.token === "string" ? input.token : "";
    const password = typeof input.password === "string" ? input.password : "";
    if (token.length < 32 || token.length > 128 || !validPassword(password)) {
      return NextResponse.json(
        { error: "The reset link or new password is invalid." },
        { status: 400 },
      );
    }

    const tokenHash = hashOpaqueToken(token);
    const passwordHash = await hashPassword(password);
    const now = new Date();
    const completed = await prisma.$transaction(async (transaction) => {
      const claimed = await transaction.passwordResetToken.updateMany({
        where: { tokenHash, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (claimed.count !== 1) return false;

      const reset = await transaction.passwordResetToken.findUnique({
        where: { tokenHash },
        select: { userId: true },
      });
      if (!reset) return false;

      await transaction.user.update({
        where: { id: reset.userId },
        data: { passwordHash },
      });
      await transaction.session.deleteMany({ where: { userId: reset.userId } });
      await transaction.passwordResetToken.deleteMany({
        where: { userId: reset.userId, usedAt: null },
      });
      return true;
    });

    if (!completed) {
      return NextResponse.json(
        { error: "This reset link is invalid, expired or already used." },
        { status: 400 },
      );
    }

    return NextResponse.json({ message: "Password updated. Please log in again." });
  } catch (error) {
    console.error("Password reset completion failed.", error);
    return NextResponse.json(
      { error: "Password reset is temporarily unavailable." },
      { status: 500 },
    );
  }
}
