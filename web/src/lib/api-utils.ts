import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { getSessionUser, type SessionUser } from "@/lib/auth";
import { DomainError } from "@/lib/services/inventory";

export async function requireRole(
  allowed: Role[]
): Promise<{ user: SessionUser } | { error: NextResponse }> {
  const user = await getSessionUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Sesi login berakhir, silakan masuk kembali." },
        { status: 401 }
      ),
    };
  }
  if (!allowed.includes(user.role)) {
    return {
      error: NextResponse.json(
        { error: "Anda tidak memiliki izin akses untuk fitur ini." },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export function handleApiError(err: unknown) {
  if (err instanceof DomainError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  console.error("API Error:", err);
  return NextResponse.json(
    { error: "Terjadi gangguan koneksi pada server. Silakan coba lagi." },
    { status: 500 }
  );
}
