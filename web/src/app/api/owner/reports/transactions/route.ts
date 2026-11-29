import { NextRequest, NextResponse } from "next/server";
import type { PaymentMethod, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(["OWNER"]);
    if ("error" in auth) return auth.error;

    const sp = req.nextUrl.searchParams;
    const branchId = sp.get("branchId") || "all";
    const method = sp.get("method") || "ALL";
    const from = sp.get("from");
    const to = sp.get("to");
    const sortBy = sp.get("sortBy") === "total" ? "grandTotal" : "createdAt";
    const sortDir = sp.get("sortDir") === "asc" ? "asc" : "desc";
    const page = Math.max(1, Number(sp.get("page") || "1"));
    const pageSize = 7;

    const where: Prisma.PosTransactionWhereInput = {};
    if (branchId !== "all") where.branchId = branchId;
    if (method !== "ALL") where.paymentMethod = method as PaymentMethod;
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(`${from}T00:00:00+07:00`);
      if (to) where.createdAt.lte = new Date(`${to}T23:59:59+07:00`);
    }

    const [totalCount, allMatching, rows, branches] = await Promise.all([
      prisma.posTransaction.count({ where }),
      prisma.posTransaction.aggregate({
        where,
        _sum: { grandTotal: true },
        _avg: { grandTotal: true },
      }),
      prisma.posTransaction.findMany({
        where,
        orderBy: { [sortBy]: sortDir },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          branch: { select: { id: true, code: true, name: true } },
          items: true,
        },
      }),
      prisma.branch.findMany({ orderBy: { code: "asc" } }),
    ]);

    const pageSubtotal = rows.reduce((s, r) => s + r.grandTotal, 0);

    return NextResponse.json({
      branches,
      rows,
      emptyMessage: rows.length === 0 ? "Tidak ada data transaksi" : null,
      summary: {
        totalRevenue: allMatching._sum.grandTotal ?? 0,
        totalCount,
        averageTicket: Math.round(allMatching._avg.grandTotal ?? 0),
        pageSubtotal,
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
