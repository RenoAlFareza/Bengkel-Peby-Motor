import { NextRequest, NextResponse } from "next/server";
import { ServiceStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";
import { updateServiceOrder } from "@/lib/services/service-order";

export const dynamic = "force-dynamic";

const PatchSchema = z.object({
  complaint: z.string().optional(),
  damageNotes: z.string().optional(),
  status: z.nativeEnum(ServiceStatus).optional(),
  mechanicId: z.string().nullable().optional(),
  laborFee: z.number().int().min(0).optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(["ADMIN", "MEKANIK", "OWNER"]);
    if ("error" in auth) return auth.error;

    const { id } = await context.params;
    const order = await prisma.serviceOrder.findUnique({
      where: { id },
      include: {
        branch: true,
        motor: { include: { customer: true } },
        mechanic: { select: { id: true, fullName: true } },
        parts: true,
        statusLogs: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!order) {
      return NextResponse.json({ error: "Data servis tidak ditemukan" }, { status: 404 });
    }
    if (auth.user.role !== "OWNER" && auth.user.branchId !== order.branchId) {
      return NextResponse.json({ error: "Akses cabang ditolak" }, { status: 403 });
    }

    return NextResponse.json({ order });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(["ADMIN", "MEKANIK", "OWNER"]);
    if ("error" in auth) return auth.error;

    const { id } = await context.params;
    const body = await req.json();
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Input pembaruan servis tidak valid" }, { status: 400 });
    }

    const updated = await updateServiceOrder({
      serviceOrderId: id,
      actorId: auth.user.id,
      actorBranchId: auth.user.branchId,
      actorRole: auth.user.role,
      ...parsed.data,
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
