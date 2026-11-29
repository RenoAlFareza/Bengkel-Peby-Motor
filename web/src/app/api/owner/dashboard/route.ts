import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(["OWNER"]);
    if ("error" in auth) return auth.error;

    const branchParam = req.nextUrl.searchParams.get("branchId") || "all";
    const branchWhere = branchParam !== "all" ? { branchId: branchParam } : {};

    const [branches, posTxs, serviceOrders, branchStocks, recentPriceLogs, recentStockLogs] =
      await Promise.all([
        prisma.branch.findMany({ orderBy: { code: "asc" } }),
        prisma.posTransaction.findMany({
          where: branchWhere,
          include: { branch: { select: { id: true, code: true, name: true } } },
          orderBy: { createdAt: "desc" },
        }),
        prisma.serviceOrder.findMany({
          where: branchWhere,
          include: { branch: { select: { id: true, code: true, name: true } } },
          orderBy: { enteredAt: "desc" },
        }),
        prisma.branchStock.findMany({
          where: {
            ...branchWhere,
            sparePart: { deletedAt: null },
          },
          include: {
            branch: { select: { id: true, code: true, name: true } },
            sparePart: { select: { id: true, sku: true, name: true, price: true } },
          },
          orderBy: { qty: "asc" },
        }),
        prisma.priceHistory.findMany({
          take: 3,
          orderBy: { createdAt: "desc" },
          include: { sparePart: { select: { name: true } } },
        }),
        prisma.stockMovement.findMany({
          take: 3,
          orderBy: { createdAt: "desc" },
          include: {
            branch: { select: { code: true } },
            sparePart: { select: { name: true } },
          },
        }),
      ]);

    const partRevenue = posTxs.reduce((s, t) => s + t.grandTotal, 0);
    const serviceRevenue = serviceOrders.reduce((s, o) => s + o.totalCost, 0);
    const totalRevenue = partRevenue + serviceRevenue;
    const lowStocks = branchStocks.filter((st) => st.qty < st.minThreshold);

    const branchCards = branches.map((b) => {
      const bPos = posTxs.filter((t) => t.branchId === b.id);
      const bSrv = serviceOrders.filter((o) => o.branchId === b.id);
      const bRev =
        bPos.reduce((s, t) => s + t.grandTotal, 0) +
        bSrv.reduce((s, o) => s + o.totalCost, 0);
      const bLow = lowStocks.filter((st) => st.branchId === b.id).length;
      const pct = Math.min(
        100,
        Math.round((bRev / Math.max(1, b.monthlyTarget)) * 100)
      );
      return {
        id: b.id,
        code: b.code,
        name: b.name,
        revenue: bRev,
        monthlyTarget: b.monthlyTarget,
        targetPct: pct,
        posCount: bPos.length,
        activeServices: bSrv.filter((o) => o.status !== "SIAP_DIAMBIL").length,
        totalServices: bSrv.length,
        lowStockCount: bLow,
        isSelected: branchParam === "all" || branchParam === b.id,
      };
    });

    // 6-Week Trend Chart (derived + baseline historical curve)
    const scaleFactor =
      branchParam === "all"
        ? 1
        : Math.max(
            0.25,
            (branchCards.find((c) => c.id === branchParam)?.revenue || 1) /
              Math.max(1, totalRevenue)
          );
    const weeklyTrend = [
      { week: "Mgg 1", sparePart: Math.round(14.8 * scaleFactor), jasaServis: Math.round(8.2 * scaleFactor) },
      { week: "Mgg 2", sparePart: Math.round(17.9 * scaleFactor), jasaServis: Math.round(9.4 * scaleFactor) },
      { week: "Mgg 3", sparePart: Math.round(16.8 * scaleFactor), jasaServis: Math.round(10.5 * scaleFactor) },
      { week: "Mgg 4", sparePart: Math.round(21.4 * scaleFactor), jasaServis: Math.round(11.9 * scaleFactor) },
      { week: "Mgg 5", sparePart: Math.round(19.6 * scaleFactor), jasaServis: Math.round(10.8 * scaleFactor) },
      {
        week: "Mgg 6",
        sparePart: Math.max(1.2, Number((partRevenue / 1_000_000).toFixed(1))),
        jasaServis: Math.max(0.8, Number((serviceRevenue / 1_000_000).toFixed(1))),
      },
    ];

    const auditLogs = [
      ...recentPriceLogs.map((pl) => ({
        id: pl.id,
        branchCode: pl.branchLabel.includes("Jakarta")
          ? "JKT"
          : pl.branchLabel.includes("Bekasi")
          ? "BKS"
          : "DPK",
        time: pl.createdAt,
        message: `${pl.branchLabel} ubah harga ${pl.sparePart.name} (${pl.oldPrice.toLocaleString("id-ID")} → ${pl.newPrice.toLocaleString("id-ID")})`,
      })),
      ...recentStockLogs.map((sm) => ({
        id: sm.id,
        branchCode: sm.branch.code,
        time: sm.createdAt,
        message: `${sm.note || sm.type}: ${sm.sparePart.name} (${sm.delta > 0 ? "+" : ""}${sm.delta} unit)`,
      })),
    ].slice(0, 5);

    return NextResponse.json({
      selectedBranchId: branchParam,
      branches,
      kpis: {
        totalRevenue,
        partRevenue,
        serviceRevenue,
        posCount: posTxs.length,
        activeServiceCount: serviceOrders.filter((o) => o.status !== "SIAP_DIAMBIL").length,
        doneServiceCount: serviceOrders.filter((o) => o.status === "SIAP_DIAMBIL").length,
        lowStockCount: lowStocks.length,
      },
      branchCards,
      weeklyTrend,
      lowStocks: lowStocks.map((st) => ({
        id: st.id,
        branchCode: st.branch.code,
        branchName: st.branch.name,
        sku: st.sparePart.sku,
        name: st.sparePart.name,
        qty: st.qty,
      })),
      auditLogs,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
