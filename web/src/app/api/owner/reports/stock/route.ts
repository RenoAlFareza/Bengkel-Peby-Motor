import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(["OWNER"]);
    if ("error" in auth) return auth.error;

    const sp = req.nextUrl.searchParams;
    const branchId = sp.get("branchId") || "all";
    const category = sp.get("category") || "ALL";
    const statusFilter = sp.get("status") || "ALL"; // ALL | MENIPIS | HABIS | AMAN
    const sortBy = sp.get("sortBy") || "qty";
    const sortDir = sp.get("sortDir") === "desc" ? "desc" : "asc";
    const page = Math.max(1, Number(sp.get("page") || "1"));
    const pageSize = 7;

    const allStocks = await prisma.branchStock.findMany({
      where: {
        ...(branchId !== "all" ? { branchId } : {}),
        sparePart: {
          deletedAt: null,
          ...(category !== "ALL" ? { category } : {}),
        },
      },
      include: {
        branch: { select: { id: true, code: true, name: true } },
        sparePart: true,
      },
    });

    const filtered = allStocks.filter((st) => {
      if (statusFilter === "HABIS") return st.qty === 0;
      if (statusFilter === "MENIPIS") return st.qty > 0 && st.qty < st.minThreshold;
      if (statusFilter === "AMAN") return st.qty >= st.minThreshold;
      return true;
    });

    filtered.sort((a, b) => {
      let cmp = 0;
      if (sortBy === "price") cmp = a.sparePart.price - b.sparePart.price;
      else cmp = a.qty - b.qty;
      return sortDir === "desc" ? -cmp : cmp;
    });

    const totalCount = filtered.length;
    const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
    const totalActiveSkus = await prisma.sparePart.count({
      where: { deletedAt: null },
    });
    const lowCount = allStocks.filter(
      (s) => s.qty > 0 && s.qty < s.minThreshold
    ).length;
    const outCount = allStocks.filter((s) => s.qty === 0).length;
    const pageUnits = rows.reduce((s, r) => s + r.qty, 0);
    const pageAssetValue = rows.reduce(
      (s, r) => s + r.qty * r.sparePart.price,
      0
    );

    const branches = await prisma.branch.findMany({ orderBy: { code: "asc" } });

    return NextResponse.json({
      branches,
      rows: rows.map((r) => ({
        id: r.id,
        branchId: r.branch.id,
        branchCode: r.branch.code,
        branchName: r.branch.name,
        sparePartId: r.sparePart.id,
        sku: r.sparePart.sku,
        name: r.sparePart.name,
        category: r.sparePart.category,
        qty: r.qty,
        minThreshold: r.minThreshold,
        price: r.sparePart.price,
        status:
          r.qty === 0 ? "HABIS" : r.qty < r.minThreshold ? "MENIPIS" : "AMAN",
      })),
      summary: {
        totalActiveSkus,
        lowCount,
        outCount,
        pageUnits,
        pageAssetValue,
      },
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
