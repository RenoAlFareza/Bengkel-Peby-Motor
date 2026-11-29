import { NextRequest, NextResponse } from "next/server";
import { PaymentMethod } from "@prisma/client";
import { z } from "zod";
import { handleApiError, requireRole } from "@/lib/api-utils";
import { createPosTransaction } from "@/lib/services/pos";
import { prisma } from "@/lib/prisma";

const PosSchema = z.object({
  branchId: z.string().optional(),
  customerName: z.string().optional(),
  paymentMethod: z.nativeEnum(PaymentMethod),
  discount: z.number().int().min(0).optional(),
  amountPaid: z.number().int().min(0).optional(),
  items: z
    .array(
      z.object({
        sparePartId: z.string().min(1),
        qty: z.number().int().positive(),
      })
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  try {
    const auth = await requireRole(["ADMIN", "OWNER"]);
    if ("error" in auth) return auth.error;

    const body = await req.json();
    const parsed = PosSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data transaksi kasir tidak lengkap" },
        { status: 400 }
      );
    }

    if (
      auth.user.role === "ADMIN" &&
      parsed.data.branchId &&
      parsed.data.branchId !== auth.user.branchId
    ) {
      return NextResponse.json({ error: "Akses cabang ditolak" }, { status: 403 });
    }

    let branchId =
      auth.user.role === "OWNER"
        ? parsed.data.branchId || auth.user.branchId
        : auth.user.branchId;

    if (!branchId) {
      const defBranch = await prisma.branch.findFirst({ orderBy: { code: "asc" } });
      branchId = defBranch?.id ?? null;
    }
    if (!branchId) {
      return NextResponse.json({ error: "Cabang tidak ditemukan" }, { status: 400 });
    }

    const tx = await createPosTransaction({
      branchId,
      cashierId: auth.user.id,
      customerName: parsed.data.customerName,
      paymentMethod: parsed.data.paymentMethod,
      discount: parsed.data.discount,
      amountPaid: parsed.data.amountPaid,
      items: parsed.data.items,
    });

    return NextResponse.json({ transaction: tx }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
