import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { checkAuthRateLimit, hashOpaqueToken, normalizeEmail } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.EMAIL_FROM;
  const appBaseUrl = process.env.APP_BASE_URL;
  if (!apiKey || !sender || !appBaseUrl) {
    return NextResponse.json(
      { error: "Password reset email is not configured. Contact the platform administrator." },
      { status: 503 },
    );
  }

  let resetUrl: URL;
  try {
    resetUrl = new URL(appBaseUrl);
    if (!["http:", "https:"].includes(resetUrl.protocol) || resetUrl.username || resetUrl.password) {
      throw new Error("Invalid application URL.");
    }
  } catch {
    return NextResponse.json(
      { error: "Password reset email is not configured correctly." },
      { status: 503 },
    );
  }

  try {
    if (await checkAuthRateLimit(request, "password-reset", 3)) {
      return NextResponse.json(
        { error: "Too many reset requests. Please try again later." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const email =
      body && typeof body === "object" && !Array.isArray(body) &&
      typeof (body as Record<string, unknown>).email === "string"
        ? normalizeEmail((body as Record<string, string>).email)
        : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const token = randomBytes(32).toString("base64url");
      const tokenHash = hashOpaqueToken(token);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await prisma.$transaction(async (transaction) => {
        await transaction.passwordResetToken.deleteMany({
          where: { userId: user.id, usedAt: null },
        });
        await transaction.passwordResetToken.create({
          data: { userId: user.id, tokenHash, expiresAt },
        });
      });

      const link = new URL("/reset-password", resetUrl);
      link.searchParams.set("token", token);
      let delivery: Response;
      try {
        delivery = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: sender,
            to: [user.email],
            subject: "Reset your SKP password",
            html: `<p>Use this one-time link to reset your SKP password. It expires in 30 minutes.</p><p><a href="${link.toString()}">Reset password</a></p>`,
          }),
          signal: AbortSignal.timeout(10_000),
        });
      } catch (error) {
        await prisma.passwordResetToken.deleteMany({ where: { tokenHash } });
        console.error("Password reset email delivery failed.", error);
        return NextResponse.json(
          { error: "Password reset email could not be sent. Please try again later." },
          { status: 502 },
        );
      }

      if (!delivery.ok) {
        await prisma.passwordResetToken.deleteMany({ where: { tokenHash } });
        console.error("Password reset email provider rejected the request.", delivery.status);
        return NextResponse.json(
          { error: "Password reset email could not be sent. Please try again later." },
          { status: 502 },
        );
      }
    }

    return NextResponse.json(
      { message: "If the account exists, password reset instructions have been sent." },
      { status: 202 },
    );
  } catch (error) {
    console.error("Password reset request failed.", error);
    return NextResponse.json(
      { error: "Password reset is temporarily unavailable." },
      { status: 500 },
    );
  }
}
