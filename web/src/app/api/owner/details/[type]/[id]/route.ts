import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  try {
    const auth = await requireRole(["OWNER"]);
    if ("error" in auth) return auth.error;

    const { type, id } = await context.params;

    if (type === "pos") {
      const tx = await prisma.posTransaction.findUnique({
        where: { id },
        include: {
          branch: true,
          cashier: { select: { fullName: true } },
          items: true,
        },
      });
      if (!tx) {
        return NextResponse.json(
          { error: "Data tidak ditemukan" },
          { status: 404 }
        );
      }
      return NextResponse.json({ type: "pos", data: tx });
    }

    if (type === "service") {
      const srv = await prisma.serviceOrder.findUnique({
        where: { id },
        include: {
          branch: true,
          motor: { include: { customer: true } },
          mechanic: { select: { fullName: true } },
          parts: true,
          statusLogs: { orderBy: { createdAt: "asc" } },
        },
      });
      if (!srv) {
        return NextResponse.json(
          { error: "Data tidak ditemukan" },
          { status: 404 }
        );
      }
      return NextResponse.json({ type: "service", data: srv });
    }

    return NextResponse.json({ error: "Tipe detail tidak dikenal" }, { status: 400 });
  } catch (err) {
    return handleApiError(err);
  }
}
