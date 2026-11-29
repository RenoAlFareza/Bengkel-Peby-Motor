import { PaymentMethod, Prisma, StockMovementType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DomainError } from "./inventory";

export interface PosCartItemInput {
  sparePartId: string;
  qty: number;
}

export async function createPosTransaction(params: {
  branchId: string;
  cashierId: string;
  customerName?: string;
  paymentMethod: PaymentMethod;
  discount?: number;
  amountPaid?: number;
  items: PosCartItemInput[];
}) {
  if (!params.items || params.items.length === 0) {
    throw new DomainError("Keranjang kasir masih kosong", 400);
  }
  const discount = Math.max(0, Math.round(params.discount ?? 0));

  return prisma.$transaction(async (tx) => {
    const branch = await tx.branch.findUnique({ where: { id: params.branchId } });
    if (!branch) throw new DomainError("Cabang tidak ditemukan", 404);

    let subtotal = 0;
    const preparedItems: Array<{
      sparePartId: string;
      skuSnapshot: string;
      nameSnapshot: string;
      qty: number;
      unitPrice: number;
      lineTotal: number;
      qtyBefore: number;
    }> = [];

    for (const item of params.items) {
      if (!Number.isInteger(item.qty) || item.qty <= 0) {
        throw new DomainError("Kuantitas barang minimal 1", 400);
      }

      const part = await tx.sparePart.findUnique({
        where: { id: item.sparePartId },
      });
      if (!part || part.deletedAt) {
        throw new DomainError("Spare part tidak ditemukan", 404);
      }

      const stockRows = await tx.$queryRaw<Array<{ id: string; qty: number }>>(
        Prisma.sql`SELECT id, qty FROM branch_stocks WHERE branch_id = ${params.branchId} AND spare_part_id = ${item.sparePartId} FOR UPDATE`
      );
      const currentQty = stockRows[0]?.qty ?? 0;
      if (currentQty - item.qty < 0) {
        throw new DomainError("Stok tidak mencukupi", 409);
      }

      const lineTotal = part.price * item.qty;
      subtotal += lineTotal;
      preparedItems.push({
        sparePartId: part.id,
        skuSnapshot: part.sku,
        nameSnapshot: part.name,
        qty: item.qty,
        unitPrice: part.price,
        lineTotal,
        qtyBefore: currentQty,
      });

      await tx.branchStock.update({
        where: { id: stockRows[0].id },
        data: { qty: currentQty - item.qty },
      });
    }

    const grandTotal = Math.max(0, subtotal - discount);
    const amountPaid = params.amountPaid ?? grandTotal;
    if (amountPaid < grandTotal) {
      throw new DomainError("Nominal pembayaran kurang dari Grand Total", 400);
    }
    const changeAmount = amountPaid - grandTotal;

    const seqCount = await tx.posTransaction.count({
      where: { branchId: params.branchId },
    });
    const invoiceNo = `POS-${branch.code}-${String(seqCount + 240).padStart(4, "0")}`;

    const createdTx = await tx.posTransaction.create({
      data: {
        invoiceNo,
        branchId: params.branchId,
        cashierId: params.cashierId,
        customerName: params.customerName?.trim() || "Pelanggan Umum",
        paymentMethod: params.paymentMethod,
        subtotal,
        discount,
        grandTotal,
        amountPaid,
        changeAmount,
        items: {
          create: preparedItems.map((it) => ({
            sparePartId: it.sparePartId,
            skuSnapshot: it.skuSnapshot,
            nameSnapshot: it.nameSnapshot,
            qty: it.qty,
            unitPrice: it.unitPrice,
            lineTotal: it.lineTotal,
          })),
        },
      },
      include: {
        branch: true,
        cashier: { select: { fullName: true } },
        items: true,
      },
    });

    for (const it of preparedItems) {
      await tx.stockMovement.create({
        data: {
          branchId: params.branchId,
          sparePartId: it.sparePartId,
          type: StockMovementType.POS_SALE,
          delta: -it.qty,
          qtyBefore: it.qtyBefore,
          qtyAfter: it.qtyBefore - it.qty,
          referenceCode: invoiceNo,
          note: `Penjualan POS (${params.paymentMethod})`,
          actorId: params.cashierId,
        },
      });
    }

    return createdTx;
  });
}
