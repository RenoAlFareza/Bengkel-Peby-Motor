import React from "react";
import { prisma } from "@/lib/prisma";
import { LandingClient } from "@/components/public/LandingClient";

export const dynamic = "force-dynamic";

export default async function PublicHomePage() {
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
      orderBy: [{ isFeatured: "desc" }, { sku: "asc" }],
      include: {
        branchStocks: {
          include: {
            branch: { select: { id: true, code: true, name: true } },
          },
        },
      },
    }),
  ]);

  return (
    <LandingClient
      branches={branches}
      services={services}
      spareParts={spareParts}
    />
  );
}
