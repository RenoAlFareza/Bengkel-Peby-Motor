import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  type SessionUser,
} from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

const LoginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Username atau kata sandi salah. Silakan periksa kembali." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { username: parsed.data.username.trim() },
      include: { branch: true },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Username atau kata sandi salah. Silakan periksa kembali." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Username atau kata sandi salah. Silakan periksa kembali." },
        { status: 401 }
      );
    }

    const sessionUser: SessionUser = {
      id: user.id,
      employeeCode: user.employeeCode,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      branchId: user.branchId,
      branchCode: user.branch?.code ?? null,
      branchName: user.branch?.name ?? null,
    };

    const token = await signSessionToken(sessionUser);
    const res = NextResponse.json({
      user: sessionUser,
      redirectTo:
        user.role === "OWNER"
          ? "/owner"
          : user.role === "ADMIN"
          ? "/admin/master"
          : "/mekanik",
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
