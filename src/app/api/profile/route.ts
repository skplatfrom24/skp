import { NextResponse } from "next/server";
import { getCurrentUser, isSameOrigin, publicUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "A JSON request body is required." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const allowedFields = new Set(["fullName", "country", "bio"]);
    if (Object.keys(input).some((field) => !allowedFields.has(field))) {
      return NextResponse.json(
        { error: "Only name, country and bio can be updated here. Account type is fixed." },
        { status: 400 },
      );
    }

    const data: { fullName?: string; country?: string; bio?: string } = {};
    if ("fullName" in input) {
      if (typeof input.fullName !== "string" || input.fullName.trim().length < 2 || input.fullName.trim().length > 80) {
        return NextResponse.json({ error: "Name must be between 2 and 80 characters." }, { status: 400 });
      }
      data.fullName = input.fullName.trim();
    }
    if ("country" in input) {
      if (typeof input.country !== "string" || input.country.trim().length < 2 || input.country.trim().length > 80) {
        return NextResponse.json({ error: "Country must be between 2 and 80 characters." }, { status: 400 });
      }
      data.country = input.country.trim();
    }
    if ("bio" in input) {
      if (typeof input.bio !== "string" || input.bio.length > 300) {
        return NextResponse.json({ error: "Bio must be 300 characters or fewer." }, { status: 400 });
      }
      data.bio = input.bio.trim();
    }
    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Provide at least one profile field to update." }, { status: 400 });
    }

    const updated = await prisma.user.update({ where: { id: user.id }, data });
    return NextResponse.json({ user: publicUser(updated) });
  } catch (error) {
    console.error("Profile update failed.", error);
    return NextResponse.json(
      { error: "Profile update is temporarily unavailable." },
      { status: 500 },
    );
  }
}
