import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      employeeCode: true,
      fullName: true,
      username: true,
      role: true,
      branchId: true,
      shiftLabel: true,
      specialization: true,
      branch: { select: { code: true, name: true, openHours: true } },
    },
  });
  return NextResponse.json({ user: dbUser });
}
