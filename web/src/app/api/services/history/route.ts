import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireRole } from "@/lib/api-utils";
import { getPlateHistory } from "@/lib/services/service-order";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(["ADMIN", "MEKANIK", "OWNER"]);
    if ("error" in auth) return auth.error;

    const plate = (req.nextUrl.searchParams.get("plate") || "").trim();
    if (!plate) {
      return NextResponse.json({
        found: false,
        plateNumber: "",
        message: "Pelanggan baru, riwayat kosong",
        motor: null,
        history: [],
      });
    }

    const result = await getPlateHistory(plate);
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
