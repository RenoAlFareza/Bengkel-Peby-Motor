import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";
import { adjustBranchStock } from "@/lib/services/inventory";

export const dynamic = "force-dynamic";

const AdjustSchema = z.object({
  sparePartId: z.string().min(1),
  delta: z.number().int(),
  note: z.string().optional(),
  branchId: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(["ADMIN", "OWNER"]);
    if ("error" in auth) return auth.error;

    const targetBranchId =
      auth.user.role === "OWNER"
        ? req.nextUrl.searchParams.get("branchId") || auth.user.branchId
        : auth.user.branchId;

    const branch = targetBranchId
      ? await prisma.branch.findUnique({ where: { id: targetBranchId } })
      : await prisma.branch.findFirst({ orderBy: { code: "asc" } });

    if (!branch) {
      return NextResponse.json({ error: "Cabang tidak ditemukan" }, { status: 404 });
    }

    const stocks = await prisma.branchStock.findMany({
      where: {
        branchId: branch.id,
        sparePart: { deletedAt: null },
      },
      include: { sparePart: true },
      orderBy: [{ qty: "asc" }],
    });

    return NextResponse.json({
      branch,
      summary: {
        totalSku: stocks.length,
        lowSku: stocks.filter((s) => s.qty > 0 && s.qty < s.minThreshold).length,
        outSku: stocks.filter((s) => s.qty === 0).length,
      },
      stocks: stocks.map((s) => ({
        id: s.id,
        sparePartId: s.sparePartId,
        sku: s.sparePart.sku,
        name: s.sparePart.name,
        category: s.sparePart.category,
        price: s.sparePart.price,
        qty: s.qty,
        minThreshold: s.minThreshold,
        status: s.qty === 0 ? "HABIS" : s.qty < s.minThreshold ? "MENIPIS" : "AMAN",
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireRole(["ADMIN", "OWNER"]);
    if ("error" in auth) return auth.error;

    const body = await req.json();
    const parsed = AdjustSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Input stok tidak valid" }, { status: 400 });
    }

    const branchId =
      auth.user.role === "OWNER"
        ? parsed.data.branchId || auth.user.branchId
        : auth.user.branchId;

    if (
      auth.user.role === "ADMIN" &&
      parsed.data.branchId &&
      parsed.data.branchId !== auth.user.branchId
    ) {
      return NextResponse.json({ error: "Akses cabang ditolak" }, { status: 403 });
    }

    if (!branchId) {
      return NextResponse.json({ error: "Cabang tidak ditemukan" }, { status: 400 });
    }

    const updated = await adjustBranchStock({
      branchId,
      sparePartId: parsed.data.sparePartId,
      delta: parsed.data.delta,
      actorId: auth.user.id,
      note: parsed.data.note,
    });

    return NextResponse.json({ stock: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
