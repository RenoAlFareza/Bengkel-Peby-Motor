import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";
import { registerServiceOrder } from "@/lib/services/service-order";

export const dynamic = "force-dynamic";

const CreateOrderSchema = z.object({
  branchId: z.string().optional(),
  customerName: z.string().min(1),
  customerPhone: z.string().optional(),
  plateNumber: z.string().min(1),
  vehicleType: z.string().min(1),
  complaint: z.string().optional(),
  mechanicId: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(["ADMIN", "MEKANIK", "OWNER"]);
    if ("error" in auth) return auth.error;

    const reqBranch = req.nextUrl.searchParams.get("branchId");
    const branchId =
      auth.user.role === "OWNER"
        ? reqBranch || auth.user.branchId
        : auth.user.branchId;

    const branch = branchId
      ? await prisma.branch.findUnique({ where: { id: branchId } })
      : await prisma.branch.findFirst({ orderBy: { code: "asc" } });

    if (!branch) {
      return NextResponse.json({ error: "Cabang tidak ditemukan" }, { status: 404 });
    }

    const [orders, mechanics, spareParts] = await Promise.all([
      prisma.serviceOrder.findMany({
        where: { branchId: branch.id },
        orderBy: { enteredAt: "desc" },
        include: {
          branch: { select: { id: true, code: true, name: true } },
          motor: { include: { customer: true } },
          mechanic: { select: { id: true, fullName: true } },
          parts: true,
          statusLogs: { orderBy: { createdAt: "asc" } },
        },
      }),
      prisma.user.findMany({
        where: { role: "MEKANIK", branchId: branch.id, isActive: true },
        select: { id: true, fullName: true, specialization: true },
      }),
      prisma.branchStock.findMany({
        where: { branchId: branch.id, sparePart: { deletedAt: null } },
        include: { sparePart: true },
        orderBy: { sparePart: { name: "asc" } },
      }),
    ]);

    return NextResponse.json({
      branch,
      orders,
      mechanics,
      availableParts: spareParts.map((s) => ({
        id: s.sparePart.id,
        sku: s.sparePart.sku,
        name: s.sparePart.name,
        price: s.sparePart.price,
        qty: s.qty,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireRole(["ADMIN", "MEKANIK", "OWNER"]);
    if ("error" in auth) return auth.error;

    const body = await req.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Nama customer, plat nomor, dan tipe motor wajib diisi." },
        { status: 400 }
      );
    }

    if (
      auth.user.role !== "OWNER" &&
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
      const def = await prisma.branch.findFirst({ orderBy: { code: "asc" } });
      branchId = def?.id ?? null;
    }
    if (!branchId) {
      return NextResponse.json({ error: "Cabang tidak ditemukan" }, { status: 400 });
    }

    const order = await registerServiceOrder({
      branchId,
      registeredById: auth.user.id,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      plateNumber: parsed.data.plateNumber,
      vehicleType: parsed.data.vehicleType,
      complaint: parsed.data.complaint,
      mechanicId: parsed.data.mechanicId,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
