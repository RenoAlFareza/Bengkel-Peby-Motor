import { Prisma, StockMovementType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export class DomainError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function createSparePart(params: {
  sku: string;
  name: string;
  brand: string;
  category: string;
  compatibility: string;
  description: string;
  price: number;
  imageUrl: string;
  shopeeUrl?: string;
  isFeatured?: boolean;
}) {
  const normalizedSku = params.sku.trim().toUpperCase();
  const existing = await prisma.sparePart.findUnique({
    where: { sku: normalizedSku },
  });
  if (existing && !existing.deletedAt) {
    throw new DomainError("Kode barang telah terdaftar", 409);
  }

  return prisma.$transaction(async (tx) => {
    const part = existing
      ? await tx.sparePart.update({
          where: { id: existing.id },
          data: {
            name: params.name.trim(),
            brand: params.brand.trim().toUpperCase(),
            category: params.category.trim(),
            compatibility: params.compatibility.trim(),
            description: params.description.trim(),
            price: params.price,
            imageUrl: params.imageUrl,
            shopeeUrl: params.shopeeUrl || null,
            isFeatured: params.isFeatured ?? false,
            deletedAt: null,
          },
        })
      : await tx.sparePart.create({
          data: {
            sku: normalizedSku,
            name: params.name.trim(),
            brand: params.brand.trim().toUpperCase(),
            category: params.category.trim(),
            compatibility: params.compatibility.trim(),
            description: params.description.trim(),
            price: params.price,
            imageUrl: params.imageUrl,
            shopeeUrl: params.shopeeUrl || null,
            isFeatured: params.isFeatured ?? false,
          },
        });

    if (!existing) {
      const branches = await tx.branch.findMany({ select: { id: true } });
      await tx.branchStock.createMany({
        data: branches.map((b) => ({
          branchId: b.id,
          sparePartId: part.id,
          qty: 0,
          minThreshold: 5,
        })),
      });
    }

    return part;
  });
}

export async function updateSparePart(
  id: string,
  params: {
    name?: string;
    brand?: string;
    category?: string;
    compatibility?: string;
    description?: string;
    imageUrl?: string;
    shopeeUrl?: string | null;
    isFeatured?: boolean;
  }
) {
  return prisma.sparePart.update({
    where: { id },
    data: params,
  });
}

export async function softDeleteSparePart(id: string) {
  return prisma.sparePart.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

export async function adjustBranchStock(params: {
  branchId: string;
  sparePartId: string;
  delta: number;
  actorId: string;
  note?: string;
  referenceCode?: string;
  type?: StockMovementType;
}) {
  if (!Number.isInteger(params.delta) || params.delta === 0) {
    throw new DomainError("Nominal penyesuaian stok tidak valid", 400);
  }

  return prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<Array<{ id: string; qty: number }>>(
      Prisma.sql`SELECT id, qty FROM branch_stocks WHERE branch_id = ${params.branchId} AND spare_part_id = ${params.sparePartId} FOR UPDATE`
    );

    if (rows.length === 0) {
      if (params.delta < 0) {
        throw new DomainError("Stok tidak mencukupi", 409);
      }
      const created = await tx.branchStock.create({
        data: {
          branchId: params.branchId,
          sparePartId: params.sparePartId,
          qty: params.delta,
          minThreshold: 5,
        },
      });
      await tx.stockMovement.create({
        data: {
          branchId: params.branchId,
          sparePartId: params.sparePartId,
          type: params.type ?? StockMovementType.ADJUST_IN,
          delta: params.delta,
          qtyBefore: 0,
          qtyAfter: params.delta,
          referenceCode: params.referenceCode,
          note: params.note || "Penyesuaian stok cabang",
          actorId: params.actorId,
        },
      });
      return created;
    }

    const current = rows[0];
    const nextQty = current.qty + params.delta;
    if (nextQty < 0) {
      throw new DomainError("Stok tidak mencukupi", 409);
    }

    const updated = await tx.branchStock.update({
      where: { id: current.id },
      data: { qty: nextQty },
    });

    await tx.stockMovement.create({
      data: {
        branchId: params.branchId,
        sparePartId: params.sparePartId,
        type:
          params.type ??
          (params.delta > 0
            ? StockMovementType.ADJUST_IN
            : StockMovementType.ADJUST_OUT),
        delta: params.delta,
        qtyBefore: current.qty,
        qtyAfter: nextQty,
        referenceCode: params.referenceCode,
        note: params.note || "Penyesuaian stok fisik cabang",
        actorId: params.actorId,
      },
    });

    return updated;
  });
}

export async function updateSparePartPrice(params: {
  sparePartId: string;
  rawPrice: string | number;
  actorId: string;
  branchLabel: string;
}) {
  const str = String(params.rawPrice).trim();
  if (!/^\d+$/.test(str)) {
    throw new DomainError("Input harga harus berupa angka", 400);
  }
  const newPrice = Number(str);
  if (!Number.isSafeInteger(newPrice) || newPrice <= 0) {
    throw new DomainError("Input harga harus berupa angka", 400);
  }

  return prisma.$transaction(async (tx) => {
    const part = await tx.sparePart.findUnique({
      where: { id: params.sparePartId },
    });
    if (!part || part.deletedAt) {
      throw new DomainError("Data tidak ditemukan", 404);
    }

    const oldPrice = part.price;
    const changePercent =
      oldPrice > 0
        ? Number((((newPrice - oldPrice) / oldPrice) * 100).toFixed(1))
        : 0;

    const updatedPart = await tx.sparePart.update({
      where: { id: part.id },
      data: { price: newPrice },
    });

    const history = await tx.priceHistory.create({
      data: {
        sparePartId: part.id,
        oldPrice,
        newPrice,
        changePercent,
        actorId: params.actorId,
        branchLabel: params.branchLabel,
      },
    });

    return { part: updatedPart, history };
  });
}
