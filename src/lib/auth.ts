import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type UserRole = "SUPER_ADMIN" | "CONSULTANT" | "STAFF" | "CUSTOMER";

export interface SessionPayload {
  sub: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export const SESSION_COOKIE_NAME = "ausvisa_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getJwtSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable is required in production.");
    }
    return new TextEncoder().encode("ausvisa-dev-fallback-secret-change-in-env");
  }
  return new TextEncoder().encode(secret);
}

export function isAdminRole(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "CONSULTANT" || role === "STAFF";
}

export function getDashboardPathForRole(role: UserRole): string {
  return isAdminRole(role) ? "/admin" : "/dashboard";
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    fullName: payload.fullName,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.fullName !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    const role = payload.role as UserRole;
    if (
      role !== "SUPER_ADMIN" &&
      role !== "CONSULTANT" &&
      role !== "STAFF" &&
      role !== "CUSTOMER"
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      email: payload.email,
      fullName: payload.fullName,
      role,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
