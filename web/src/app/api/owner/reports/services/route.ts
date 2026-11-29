import { NextRequest, NextResponse } from "next/server";
import type { Prisma, ServiceStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(["OWNER"]);
    if ("error" in auth) return auth.error;

    const sp = req.nextUrl.searchParams;
    const branchId = sp.get("branchId") || "all";
    const status = sp.get("status") || "ALL";
    const from = sp.get("from");
    const to = sp.get("to");
    const sortBy = sp.get("sortBy") === "totalCost" ? "totalCost" : "enteredAt";
    const sortDir = sp.get("sortDir") === "asc" ? "asc" : "desc";
    const page = Math.max(1, Number(sp.get("page") || "1"));
    const pageSize = 7;

    const where: Prisma.ServiceOrderWhereInput = {};
    if (branchId !== "all") where.branchId = branchId;
    if (status !== "ALL") where.status = status as ServiceStatus;
    if (from || to) {
      where.enteredAt = {};
      if (from) where.enteredAt.gte = new Date(`${from}T00:00:00+07:00`);
      if (to) where.enteredAt.lte = new Date(`${to}T23:59:59+07:00`);
    }

    const [totalCount, agg, doneCount, rows, branches] = await Promise.all([
      prisma.serviceOrder.count({ where }),
      prisma.serviceOrder.aggregate({ where, _sum: { totalCost: true } }),
      prisma.serviceOrder.count({
        where: { ...where, status: "SIAP_DIAMBIL" },
      }),
      prisma.serviceOrder.findMany({
        where,
        orderBy: { [sortBy]: sortDir },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          branch: { select: { id: true, code: true, name: true } },
          motor: { include: { customer: true } },
          mechanic: { select: { fullName: true } },
        },
      }),
      prisma.branch.findMany({ orderBy: { code: "asc" } }),
    ]);

    return NextResponse.json({
      branches,
      rows,
      summary: {
        totalCount,
        doneCount,
        totalRevenue: agg._sum.totalCost ?? 0,
        pageTotalCost: rows.reduce((s, r) => s + r.totalCost, 0),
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
