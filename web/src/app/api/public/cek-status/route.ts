import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePlate } from "@/lib/format";
import { handleApiError } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

// Lightweight sliding-window rate limiter per IP (30 req/min)
const rateMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || entry.resetAt < now) {
    rateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 30) return false;
  entry.count += 1;
  return true;
}

export async function GET(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan. Coba lagi sebentar." },
        { status: 429 }
      );
    }

    const q = (req.nextUrl.searchParams.get("q") || "").trim();
    if (!q) {
      return NextResponse.json(
        { error: "Data tidak ditemukan" },
        { status: 404 }
      );
    }

    const normalizedPlate = normalizePlate(q);
    const compactQ = q.replace(/\s+/g, "").toUpperCase();

    const order = await prisma.serviceOrder.findFirst({
      where: {
        OR: [
          { receiptNo: { equals: q, mode: "insensitive" } },
          { motor: { plateNumber: { equals: normalizedPlate, mode: "insensitive" } } },
          {
            motor: {
              plateNumber: {
                equals: compactQ.replace(/^([A-Z]{1,2})(\d+)([A-Z]+)$/, "$1 $2 $3"),
                mode: "insensitive",
              },
            },
          },
        ],
      },
      orderBy: { enteredAt: "desc" },
      include: {
        branch: true,
        motor: { include: { customer: true } },
        mechanic: { select: { fullName: true } },
        parts: true,
        statusLogs: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Data tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
