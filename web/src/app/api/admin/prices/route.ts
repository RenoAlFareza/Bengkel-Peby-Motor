import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";
import { updateSparePartPrice } from "@/lib/services/inventory";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireRole(["ADMIN", "OWNER"]);
    if ("error" in auth) return auth.error;

    const [parts, histories] = await Promise.all([
      prisma.sparePart.findMany({
        where: { deletedAt: null },
        orderBy: { sku: "asc" },
        select: { id: true, sku: true, name: true, price: true, brand: true },
      }),
      prisma.priceHistory.findMany({
        orderBy: { createdAt: "desc" },
        take: 30,
        include: {
          sparePart: { select: { sku: true, name: true } },
        },
      }),
    ]);

    return NextResponse.json({ parts, histories });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireRole(["ADMIN", "OWNER"]);
    if ("error" in auth) return auth.error;

    const body = await req.json();
    const { sparePartId, newPrice } = body || {};
    if (!sparePartId) {
      return NextResponse.json({ error: "Spare part wajib dipilih" }, { status: 400 });
    }

    const result = await updateSparePartPrice({
      sparePartId: String(sparePartId),
      rawPrice: newPrice,
      actorId: auth.user.id,
      branchLabel: auth.user.fullName,
    });

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
