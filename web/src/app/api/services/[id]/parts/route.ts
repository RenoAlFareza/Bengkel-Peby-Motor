import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError, requireRole } from "@/lib/api-utils";
import { addServicePart, removeServicePart } from "@/lib/services/service-order";

const AddPartSchema = z.object({
  sparePartId: z.string().min(1),
  qty: z.number().int().positive().default(1),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(["ADMIN", "MEKANIK", "OWNER"]);
    if ("error" in auth) return auth.error;

    const { id } = await context.params;
    const body = await req.json();
    const parsed = AddPartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Spare part dan jumlah wajib valid" }, { status: 400 });
    }

    const order = await addServicePart({
      serviceOrderId: id,
      sparePartId: parsed.data.sparePartId,
      qty: parsed.data.qty,
      actorId: auth.user.id,
      actorBranchId: auth.user.branchId,
      actorRole: auth.user.role,
    });

    return NextResponse.json({ order });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(["ADMIN", "MEKANIK", "OWNER"]);
    if ("error" in auth) return auth.error;

    const { id } = await context.params;
    const orderPartId = req.nextUrl.searchParams.get("orderPartId");
    if (!orderPartId) {
      return NextResponse.json({ error: "orderPartId wajib diisi" }, { status: 400 });
    }

    const order = await removeServicePart({
      serviceOrderId: id,
      orderPartId,
      actorId: auth.user.id,
      actorBranchId: auth.user.branchId,
      actorRole: auth.user.role,
    });

    return NextResponse.json({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
