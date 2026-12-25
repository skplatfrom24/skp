import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const scryptAsync = promisify(scrypt);
const SESSION_COOKIE = "skp_session";
const SESSION_DAYS = 30;
const SHORT_SESSION_HOURS = 24;

export type PublicUser = Pick<
  User,
  | "id"
  | "fullName"
  | "username"
  | "email"
  | "phone"
  | "gender"
  | "role"
  | "status"
  | "country"
  | "bio"
  | "profilePhotoUrl"
  | "coverPhotoUrl"
  | "membership"
  | "kycStatus"
  | "createdAt"
>;

export function publicUser(user: User): PublicUser {
  const {
    id,
    fullName,
    username,
    email,
    phone,
    gender,
    role,
    status,
    country,
    bio,
    profilePhotoUrl,
    coverPhotoUrl,
    membership,
    kycStatus,
    createdAt,
  } = user;

  return {
    id,
    fullName,
    username,
    email,
    phone,
    gender,
    role,
    status,
    country,
    bio,
    profilePhotoUrl,
    coverPhotoUrl,
    membership,
    kycStatus,
    createdAt,
  };
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt$${salt.toString("base64url")}$${derivedKey.toString("base64url")}`;
}

export async function verifyPassword(
  password: string,
  encodedHash: string,
): Promise<boolean> {
  const [algorithm, saltValue, keyValue, extra] = encodedHash.split("$");
  if (algorithm !== "scrypt" || !saltValue || !keyValue || extra !== undefined) {
    return false;
  }

  const salt = Buffer.from(saltValue, "base64url");
  const expectedKey = Buffer.from(keyValue, "base64url");
  if (salt.length !== 16 || expectedKey.length !== 64) return false;

  const actualKey = (await scryptAsync(password, salt, expectedKey.length)) as Buffer;
  return timingSafeEqual(actualKey, expectedKey);
}

export function hashOpaqueToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueSession(
  userId: string,
  remember: boolean,
  client: Pick<Prisma.TransactionClient, "session"> = prisma,
) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(
    Date.now() +
      (remember
        ? SESSION_DAYS * 24 * 60 * 60 * 1000
        : SHORT_SESSION_HOURS * 60 * 60 * 1000),
  );

  await client.session.create({
    data: { userId, tokenHash: hashOpaqueToken(token), expiresAt },
  });

  return { token, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}

export async function getSessionToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value;
}

export async function getCurrentUser(token?: string) {
  const sessionToken = token ?? (await getSessionToken());
  if (!sessionToken) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashOpaqueToken(sessionToken) },
    include: { user: true },
  });

  if (!session || session.expiresAt <= new Date() || session.user.status !== "ACTIVE") {
    return null;
  }

  return session.user;
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const requestHost =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const forwardedProtocol = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim();
  if (!origin || !requestHost) return false;

  try {
    const parsedOrigin = new URL(origin);
    const expectedProtocol =
      forwardedProtocol ?? new URL(request.url).protocol.slice(0, -1);
    return (
      !parsedOrigin.username &&
      !parsedOrigin.password &&
      parsedOrigin.host === requestHost &&
      parsedOrigin.protocol === `${expectedProtocol}:`
    );
  } catch {
    return false;
  }
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizePhone(value: string): string {
  return value.replace(/[\s().-]/g, "");
}

export function validPassword(value: string): boolean {
  return value.length >= 8 && value.length <= 128;
}

export async function checkAuthRateLimit(
  request: Request,
  action: string,
  limit: number,
  windowSeconds = 15 * 60,
): Promise<boolean> {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = request.headers.get("x-real-ip") ?? forwardedFor?.split(",")[0]?.trim() ?? "unknown";
  const key = hashOpaqueToken(`${action}:${ip}`);
  const nextExpiry = new Date(Date.now() + windowSeconds * 1000);
  const rows = await prisma.$queryRaw<{ attempts: number }[]>`
    INSERT INTO "AuthRateLimit" ("key", "attempts", "expiresAt")
    VALUES (${key}, 1, ${nextExpiry})
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE
        WHEN "AuthRateLimit"."expiresAt" <= NOW() THEN 1
        ELSE "AuthRateLimit"."attempts" + 1
      END,
      "expiresAt" = CASE
        WHEN "AuthRateLimit"."expiresAt" <= NOW() THEN EXCLUDED."expiresAt"
        ELSE "AuthRateLimit"."expiresAt"
      END
    RETURNING "attempts"
  `;

  return (rows[0]?.attempts ?? limit + 1) > limit;
}
