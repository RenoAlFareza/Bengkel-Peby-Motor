import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [branches, services, spareParts] = await Promise.all([
      prisma.branch.findMany({
        where: { isActive: true },
        orderBy: { code: "asc" },
      }),
      prisma.serviceCatalog.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.sparePart.findMany({
        where: { deletedAt: null },
        orderBy: { sku: "asc" },
        include: {
          branchStocks: {
            include: {
              branch: { select: { id: true, code: true, name: true } },
            },
          },
        },
      }),
    ]);

    return NextResponse.json({ branches, services, spareParts });
  } catch (err) {
    return handleApiError(err);
  }
}
