import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { Role } from "@prisma/client";

export const SESSION_COOKIE_NAME = "peby_session";

export interface SessionUser {
  id: string;
  employeeCode: string;
  username: string;
  fullName: string;
  role: Role;
  branchId: string | null;
  branchCode: string | null;
  branchName: string | null;
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "peby-motor-central-dev-fallback-secret-2026";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({ user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload || typeof payload !== "object" || !("user" in payload)) {
      return null;
    }
    return payload.user as SessionUser;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function canAccessBranch(
  user: SessionUser,
  targetBranchId: string
): boolean {
  if (user.role === "OWNER") return true;
  return user.branchId === targetBranchId;
}
