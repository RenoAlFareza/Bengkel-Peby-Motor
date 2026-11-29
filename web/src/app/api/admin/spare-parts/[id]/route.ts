import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError, requireRole } from "@/lib/api-utils";
import {
  softDeleteSparePart,
  updateSparePart,
} from "@/lib/services/inventory";

const PatchSchema = z.object({
  name: z.string().min(2).optional(),
  brand: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  compatibility: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  shopeeUrl: z.string().nullable().optional(),
  isFeatured: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(["ADMIN", "OWNER"]);
    if ("error" in auth) return auth.error;

    const { id } = await context.params;
    const body = await req.json();
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data perubahan tidak valid" }, { status: 400 });
    }

    const updated = await updateSparePart(id, parsed.data);
    return NextResponse.json({ part: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(["ADMIN", "OWNER"]);
    if ("error" in auth) return auth.error;

    const { id } = await context.params;
    await softDeleteSparePart(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
