import { Prisma, ServiceStatus, StockMovementType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isValidIndonesianPlate, normalizePlate } from "@/lib/format";
import { DomainError } from "./inventory";

export async function registerServiceOrder(params: {
  branchId: string;
  registeredById: string;
  customerName: string;
  customerPhone?: string;
  plateNumber: string;
  vehicleType: string;
  complaint?: string;
  mechanicId?: string;
}) {
  if (!params.customerName.trim()) {
    throw new DomainError("Nama customer wajib diisi", 400);
  }
  if (!isValidIndonesianPlate(params.plateNumber)) {
    throw new DomainError(
      "Plat nomor tidak lengkap atau format tidak valid (contoh: B 4821 KXY)",
      400
    );
  }
  if (!params.vehicleType.trim()) {
    throw new DomainError("Tipe motor wajib diisi", 400);
  }

  const plate = normalizePlate(params.plateNumber);

  return prisma.$transaction(async (tx) => {
    const branch = await tx.branch.findUnique({ where: { id: params.branchId } });
    if (!branch) throw new DomainError("Cabang tidak ditemukan", 404);

    let motor = await tx.motor.findUnique({ where: { plateNumber: plate } });
    if (!motor) {
      const cust = await tx.customer.create({
        data: {
          name: params.customerName.trim(),
          phone: params.customerPhone?.trim() || "-",
        },
      });
      motor = await tx.motor.create({
        data: {
          customerId: cust.id,
          plateNumber: plate,
          vehicleType: params.vehicleType.trim(),
        },
      });
    }

    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}${String(now.getDate()).padStart(2, "0")}`;
    const count = await tx.serviceOrder.count({
      where: { branchId: params.branchId },
    });
    const receiptNo = `PM-${branch.code}-${ymd}-${String(count + 10).padStart(
      3,
      "0"
    )}`;

    const order = await tx.serviceOrder.create({
      data: {
        receiptNo,
        branchId: params.branchId,
        motorId: motor.id,
        registeredById: params.registeredById,
        mechanicId: params.mechanicId || null,
        complaint:
          params.complaint?.trim() || "Pengecekan & servis berkala kendaraan",
        damageNotes: "",
        status: ServiceStatus.ANTREAN,
        laborFee: 60000,
        totalCost: 60000,
        estimatedDoneAt: "Estimasi ± 2 Jam",
        statusLogs: {
          create: {
            status: ServiceStatus.ANTREAN,
            note: `Terdaftar di ${branch.name}`,
            actorId: params.registeredById,
          },
        },
      },
      include: {
        branch: true,
        motor: { include: { customer: true } },
        mechanic: { select: { id: true, fullName: true } },
        parts: true,
        statusLogs: { orderBy: { createdAt: "asc" } },
      },
    });

    return order;
  });
}

export async function updateServiceOrder(params: {
  serviceOrderId: string;
  actorId: string;
  actorBranchId: string | null;
  actorRole: string;
  complaint?: string;
  damageNotes?: string;
  status?: ServiceStatus;
  mechanicId?: string | null;
  laborFee?: number;
}) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.serviceOrder.findUnique({
      where: { id: params.serviceOrderId },
      include: { parts: true },
    });
    if (!existing) throw new DomainError("Data servis tidak ditemukan", 404);
    if (
      params.actorRole !== "OWNER" &&
      params.actorBranchId !== existing.branchId
    ) {
      throw new DomainError("Akses cabang ditolak", 403);
    }

    const partsTotal = existing.parts.reduce((s, p) => s + p.lineTotal, 0);
    const laborFee = params.laborFee ?? existing.laborFee;
    const totalCost = partsTotal + laborFee;

    const statusChanged = params.status && params.status !== existing.status;
    const nextStatus = params.status ?? existing.status;

    const updated = await tx.serviceOrder.update({
      where: { id: existing.id },
      data: {
        complaint:
          params.complaint !== undefined ? params.complaint : existing.complaint,
        damageNotes:
          params.damageNotes !== undefined
            ? params.damageNotes
            : existing.damageNotes,
        status: nextStatus,
        mechanicId:
          params.mechanicId !== undefined
            ? params.mechanicId
            : existing.mechanicId,
        laborFee,
        totalCost,
        completedAt:
          statusChanged && nextStatus === ServiceStatus.SIAP_DIAMBIL
            ? new Date()
            : existing.completedAt,
      },
      include: {
        branch: true,
        motor: { include: { customer: true } },
        mechanic: { select: { id: true, fullName: true } },
        parts: true,
        statusLogs: { orderBy: { createdAt: "asc" } },
      },
    });

    if (statusChanged) {
      await tx.serviceStatusLog.create({
        data: {
          serviceOrderId: existing.id,
          status: nextStatus,
          note: `Status diperbarui ke ${nextStatus}`,
          actorId: params.actorId,
        },
      });
    }

    return updated;
  });
}

export async function addServicePart(params: {
  serviceOrderId: string;
  sparePartId: string;
  qty: number;
  actorId: string;
  actorBranchId: string | null;
  actorRole: string;
}) {
  if (!Number.isInteger(params.qty) || params.qty <= 0) {
    throw new DomainError("Kuantitas minimal 1", 400);
  }

  return prisma.$transaction(async (tx) => {
    const order = await tx.serviceOrder.findUnique({
      where: { id: params.serviceOrderId },
      include: { parts: true },
    });
    if (!order) throw new DomainError("Data servis tidak ditemukan", 404);
    if (params.actorRole !== "OWNER" && params.actorBranchId !== order.branchId) {
      throw new DomainError("Akses cabang ditolak", 403);
    }

    const part = await tx.sparePart.findUnique({
      where: { id: params.sparePartId },
    });
    if (!part || part.deletedAt) {
      throw new DomainError("Spare part tidak ditemukan", 404);
    }

    const stockRows = await tx.$queryRaw<Array<{ id: string; qty: number }>>(
      Prisma.sql`SELECT id, qty FROM branch_stocks WHERE branch_id = ${order.branchId} AND spare_part_id = ${part.id} FOR UPDATE`
    );
    const currentQty = stockRows[0]?.qty ?? 0;
    if (currentQty - params.qty < 0) {
      throw new DomainError("Stok tidak mencukupi", 409);
    }

    await tx.branchStock.update({
      where: { id: stockRows[0].id },
      data: { qty: currentQty - params.qty },
    });

    await tx.stockMovement.create({
      data: {
        branchId: order.branchId,
        sparePartId: part.id,
        type: StockMovementType.SERVICE_USE,
        delta: -params.qty,
        qtyBefore: currentQty,
        qtyAfter: currentQty - params.qty,
        referenceCode: order.receiptNo,
        note: `Digunakan pada servis ${order.receiptNo}`,
        actorId: params.actorId,
      },
    });

    const lineTotal = part.price * params.qty;
    await tx.serviceOrderPart.create({
      data: {
        serviceOrderId: order.id,
        sparePartId: part.id,
        nameSnapshot: part.name,
        qty: params.qty,
        unitPrice: part.price,
        lineTotal,
        isAvailable: true,
      },
    });

    const allParts = await tx.serviceOrderPart.findMany({
      where: { serviceOrderId: order.id },
    });
    const newTotalCost =
      order.laborFee + allParts.reduce((sum, item) => sum + item.lineTotal, 0);

    return tx.serviceOrder.update({
      where: { id: order.id },
      data: { totalCost: newTotalCost },
      include: {
        branch: true,
        motor: { include: { customer: true } },
        mechanic: { select: { id: true, fullName: true } },
        parts: true,
        statusLogs: { orderBy: { createdAt: "asc" } },
      },
    });
  });
}

export async function removeServicePart(params: {
  serviceOrderId: string;
  orderPartId: string;
  actorId: string;
  actorBranchId: string | null;
  actorRole: string;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.serviceOrder.findUnique({
      where: { id: params.serviceOrderId },
    });
    if (!order) throw new DomainError("Data servis tidak ditemukan", 404);
    if (params.actorRole !== "OWNER" && params.actorBranchId !== order.branchId) {
      throw new DomainError("Akses cabang ditolak", 403);
    }

    const orderPart = await tx.serviceOrderPart.findUnique({
      where: { id: params.orderPartId },
    });
    if (!orderPart || orderPart.serviceOrderId !== order.id) {
      throw new DomainError("Item spare part servis tidak ditemukan", 404);
    }

    const stockRows = await tx.$queryRaw<Array<{ id: string; qty: number }>>(
      Prisma.sql`SELECT id, qty FROM branch_stocks WHERE branch_id = ${order.branchId} AND spare_part_id = ${orderPart.sparePartId} FOR UPDATE`
    );
    if (stockRows.length > 0) {
      const currentQty = stockRows[0].qty;
      await tx.branchStock.update({
        where: { id: stockRows[0].id },
        data: { qty: currentQty + orderPart.qty },
      });
      await tx.stockMovement.create({
        data: {
          branchId: order.branchId,
          sparePartId: orderPart.sparePartId,
          type: StockMovementType.SERVICE_RETURN,
          delta: orderPart.qty,
          qtyBefore: currentQty,
          qtyAfter: currentQty + orderPart.qty,
          referenceCode: order.receiptNo,
          note: `Pengembalian part dari servis ${order.receiptNo}`,
          actorId: params.actorId,
        },
      });
    }

    await tx.serviceOrderPart.delete({ where: { id: orderPart.id } });

    const remaining = await tx.serviceOrderPart.findMany({
      where: { serviceOrderId: order.id },
    });
    const newTotalCost =
      order.laborFee + remaining.reduce((sum, item) => sum + item.lineTotal, 0);

    return tx.serviceOrder.update({
      where: { id: order.id },
      data: { totalCost: newTotalCost },
      include: {
        branch: true,
        motor: { include: { customer: true } },
        mechanic: { select: { id: true, fullName: true } },
        parts: true,
        statusLogs: { orderBy: { createdAt: "asc" } },
      },
    });
  });
}

export async function getPlateHistory(rawPlate: string) {
  const plate = normalizePlate(rawPlate);
  const motor = await prisma.motor.findFirst({
    where: {
      plateNumber: { equals: plate, mode: "insensitive" },
    },
    include: {
      customer: true,
      serviceOrders: {
        orderBy: { enteredAt: "desc" },
        include: {
          branch: { select: { name: true, code: true } },
          mechanic: { select: { fullName: true } },
          parts: true,
        },
      },
    },
  });

  if (!motor || motor.serviceOrders.length === 0) {
    return {
      found: false,
      plateNumber: plate,
      message: "Pelanggan baru, riwayat kosong",
      motor: null,
      history: [],
    };
  }

  return {
    found: true,
    plateNumber: motor.plateNumber,
    message: null,
    motor: {
      vehicleType: motor.vehicleType,
      customerName: motor.customer.name,
      customerPhone: motor.customer.phone,
    },
    history: motor.serviceOrders,
  };
}
