import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireRole } from "@/lib/api-utils";
import { createSparePart } from "@/lib/services/inventory";

export const dynamic = "force-dynamic";

const CreateSchema = z.object({
  sku: z.string().min(2),
  name: z.string().min(2),
  brand: z.string().min(1),
  category: z.string().min(1),
  compatibility: z.string().default("Universal Motor Matic & Bebek"),
  description: z.string().default("Suku cadang original bergaransi resmi Peby Motor Central."),
  price: z.coerce.number().int().positive(),
  imageUrl: z.string().min(1),
  shopeeUrl: z.string().optional(),
  isFeatured: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(["ADMIN", "OWNER"]);
    if ("error" in auth) return auth.error;

    const category = req.nextUrl.searchParams.get("category") || "ALL";
    const q = (req.nextUrl.searchParams.get("q") || "").trim();
    const branchId = auth.user.branchId;

    const parts = await prisma.sparePart.findMany({
      where: {
        deletedAt: null,
        ...(category !== "ALL" ? { category } : {}),
        ...(q
          ? {
              OR: [
                { sku: { contains: q, mode: "insensitive" } },
                { name: { contains: q, mode: "insensitive" } },
                { brand: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { sku: "asc" },
      include: {
        branchStocks: branchId
          ? { where: { branchId } }
          : { include: { branch: { select: { code: true, name: true } } } },
      },
    });

    return NextResponse.json({
      parts: parts.map((p) => ({
        ...p,
        branchQty: p.branchStocks[0]?.qty ?? 0,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireRole(["ADMIN", "OWNER"]);
    if ("error" in auth) return auth.error;

    const body = await req.json();
    const parsed = CreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Lengkapi seluruh field wajib (SKU, Nama, Brand, Kategori, Harga)." },
        { status: 400 }
      );
    }

    const part = await createSparePart(parsed.data);
    return NextResponse.json({ part }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
