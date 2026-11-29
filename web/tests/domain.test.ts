import { describe, expect, it, vi, beforeEach } from "vitest";
import { PaymentMethod, Role } from "@prisma/client";

const mockTx = vi.hoisted(() => ({
  $queryRaw: vi.fn(),
  sparePart: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  branch: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
  },
  branchStock: {
    createMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  stockMovement: {
    create: vi.fn(),
  },
  priceHistory: {
    create: vi.fn(),
  },
  posTransaction: {
    count: vi.fn(),
    create: vi.fn(),
  },
  customer: {
    create: vi.fn(),
  },
  motor: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
  },
  serviceOrder: {
    count: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  serviceOrderPart: {
    create: vi.fn(),
    findUnique: vi.fn(),
    findMany: vi.fn(),
    delete: vi.fn(),
  },
  serviceStatusLog: {
    create: vi.fn(),
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    ...mockTx,
    $transaction: async (cb: (tx: typeof mockTx) => Promise<unknown>) =>
      cb(mockTx),
  },
}));

import {
  adjustBranchStock,
  createSparePart,
  updateSparePartPrice,
} from "@/lib/services/inventory";
import { createPosTransaction } from "@/lib/services/pos";
import {
  addServicePart,
  getPlateHistory,
  registerServiceOrder,
  removeServicePart,
} from "@/lib/services/service-order";
import { canAccessBranch, type SessionUser } from "@/lib/auth";
import { isValidIndonesianPlate, normalizePlate } from "@/lib/format";
import { buildWhatsAppLink } from "@/lib/whatsapp";

function shouldShowMobilSection(services: Array<{ category: "MOTOR_CVT" | "MOBIL" }>) {
  return services.some((s) => s.category === "MOBIL");
}

describe("Bengkel Peby Motor Central — Domain & SKPL Verification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. Rejects stock deduction exceeding remaining branch stock with exact SKPL message", async () => {
    mockTx.$queryRaw.mockResolvedValueOnce([{ id: "bs-1", qty: 3 }]);

    await expect(
      adjustBranchStock({
        branchId: "branch-dpk",
        sparePartId: "part-busi",
        delta: -10,
        actorId: "adm-dpk",
      })
    ).rejects.toThrow("Stok tidak mencukupi");
  });

  it("2. Rejects POS checkout if cart quantity exceeds branch stock", async () => {
    mockTx.branch.findUnique.mockResolvedValueOnce({ id: "branch-dpk", code: "DPK" });
    mockTx.sparePart.findUnique.mockResolvedValueOnce({
      id: "part-busi",
      sku: "BRT-BSI-001",
      name: "Busi BRT",
      price: 85000,
      deletedAt: null,
    });
    mockTx.$queryRaw.mockResolvedValueOnce([{ id: "bs-1", qty: 2 }]);

    await expect(
      createPosTransaction({
        branchId: "branch-dpk",
        cashierId: "adm-dpk",
        paymentMethod: PaymentMethod.QRIS,
        items: [{ sparePartId: "part-busi", qty: 5 }],
      })
    ).rejects.toThrow("Stok tidak mencukupi");
  });

  it("3. Deducts stock atomically when adding service part and restores stock when removing", async () => {
    mockTx.serviceOrder.findUnique.mockResolvedValueOnce({
      id: "srv-1",
      receiptNo: "PM-DPK-004",
      branchId: "branch-dpk",
      laborFee: 60000,
      parts: [],
    });
    mockTx.sparePart.findUnique.mockResolvedValueOnce({
      id: "part-kampas",
      name: "Kampas Ganda PROPER",
      price: 235000,
      deletedAt: null,
    });
    mockTx.$queryRaw.mockResolvedValueOnce([{ id: "bs-2", qty: 18 }]);
    mockTx.serviceOrderPart.findMany.mockResolvedValueOnce([{ lineTotal: 235000 }]);
    mockTx.serviceOrder.update.mockResolvedValueOnce({ id: "srv-1", totalCost: 295000 });

    const added = await addServicePart({
      serviceOrderId: "srv-1",
      sparePartId: "part-kampas",
      qty: 1,
      actorId: "mek-rian",
      actorBranchId: "branch-dpk",
      actorRole: "MEKANIK",
    });
    expect(added.totalCost).toBe(295000);
    expect(mockTx.branchStock.update).toHaveBeenCalledWith({
      where: { id: "bs-2" },
      data: { qty: 17 },
    });

    // Now test removal restoring stock from 17 -> 18
    mockTx.serviceOrder.findUnique.mockResolvedValueOnce({
      id: "srv-1",
      receiptNo: "PM-DPK-004",
      branchId: "branch-dpk",
      laborFee: 60000,
    });
    mockTx.serviceOrderPart.findUnique.mockResolvedValueOnce({
      id: "op-1",
      serviceOrderId: "srv-1",
      sparePartId: "part-kampas",
      qty: 1,
    });
    mockTx.$queryRaw.mockResolvedValueOnce([{ id: "bs-2", qty: 17 }]);
    mockTx.serviceOrderPart.findMany.mockResolvedValueOnce([]);
    mockTx.serviceOrder.update.mockResolvedValueOnce({ id: "srv-1", totalCost: 60000 });

    const removed = await removeServicePart({
      serviceOrderId: "srv-1",
      orderPartId: "op-1",
      actorId: "mek-rian",
      actorBranchId: "branch-dpk",
      actorRole: "MEKANIK",
    });
    expect(removed.totalCost).toBe(60000);
    expect(mockTx.branchStock.update).toHaveBeenLastCalledWith({
      where: { id: "bs-2" },
      data: { qty: 18 },
    });
  });

  it("4. Rejects non-numeric price input and logs PriceHistory on valid update", async () => {
    await expect(
      updateSparePartPrice({
        sparePartId: "part-kampas",
        rawPrice: "235abc",
        actorId: "adm-dpk",
        branchLabel: "Nadia (Depok)",
      })
    ).rejects.toThrow("Input harga harus berupa angka");

    mockTx.sparePart.findUnique.mockResolvedValueOnce({
      id: "part-kampas",
      price: 225000,
      deletedAt: null,
    });
    mockTx.sparePart.update.mockResolvedValueOnce({
      id: "part-kampas",
      price: 235000,
    });
    mockTx.priceHistory.create.mockResolvedValueOnce({
      oldPrice: 225000,
      newPrice: 235000,
      changePercent: 4.4,
    });

    const ok = await updateSparePartPrice({
      sparePartId: "part-kampas",
      rawPrice: "235000",
      actorId: "adm-dpk",
      branchLabel: "Nadia (Depok)",
    });
    expect(ok.history.changePercent).toBe(4.4);
  });

  it("5. Rejects duplicate SKU code with exact SKPL message", async () => {
    mockTx.sparePart.findUnique.mockResolvedValueOnce({
      id: "part-busi",
      sku: "BRT-BSI-001",
      deletedAt: null,
    });

    await expect(
      createSparePart({
        sku: "BRT-BSI-001",
        name: "Busi Duplikat",
        brand: "BRT",
        category: "Pengapian",
        compatibility: "All",
        description: "Test",
        price: 85000,
        imageUrl: "/assets/products/busi-brt.jpg",
      })
    ).rejects.toThrow("Kode barang telah terdaftar");
  });

  it("6. Validates Indonesian plate format & returns exact SKPL empty history message", async () => {
    expect(isValidIndonesianPlate("B 4821 KXY")).toBe(true);
    expect(isValidIndonesianPlate("B 12")).toBe(false);
    expect(normalizePlate("  b   4821   kxy ")).toBe("B 4821 KXY");

    await expect(
      registerServiceOrder({
        branchId: "branch-dpk",
        registeredById: "adm-dpk",
        customerName: "Andi",
        plateNumber: "B12",
        vehicleType: "Beat",
      })
    ).rejects.toThrow("Plat nomor tidak lengkap");

    mockTx.motor.findFirst.mockResolvedValueOnce(null);
    const hist = await getPlateHistory("B 9999 NEW");
    expect(hist.found).toBe(false);
    expect(hist.message).toBe("Pelanggan baru, riwayat kosong");
  });

  it("7. Enforces multi-branch RBAC isolation and formats demo WhatsApp link", () => {
    const owner: SessionUser = {
      id: "u1",
      employeeCode: "OWN-001",
      username: "owner.pebymotor",
      fullName: "Peby",
      role: Role.OWNER,
      branchId: null,
      branchCode: null,
      branchName: null,
    };
    const adminDepok: SessionUser = {
      id: "u2",
      employeeCode: "ADM-DPK-01",
      username: "admin.depok",
      fullName: "Nadia",
      role: Role.ADMIN,
      branchId: "branch-dpk",
      branchCode: "DPK",
      branchName: "Depok",
    };

    expect(canAccessBranch(owner, "branch-bks")).toBe(true);
    expect(canAccessBranch(adminDepok, "branch-dpk")).toBe(true);
    expect(canAccessBranch(adminDepok, "branch-bks")).toBe(false);

    const wa = buildWhatsAppLink("Halo Admin", "6281234567890");
    expect(wa).toBe("https://wa.me/6281234567890?text=Halo%20Admin");

    expect(shouldShowMobilSection([{ category: "MOTOR_CVT" }])).toBe(false);
    expect(
      shouldShowMobilSection([{ category: "MOTOR_CVT" }, { category: "MOBIL" }])
    ).toBe(true);
  });
});
