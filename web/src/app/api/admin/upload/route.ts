import { NextRequest, NextResponse } from "next/server";
import { handleApiError, requireRole } from "@/lib/api-utils";
import { getStorageAdapter } from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireRole(["ADMIN", "OWNER"]);
    if ("error" in auth) return auth.error;

    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan" },
        { status: 400 }
      );
    }

    const adapter = getStorageAdapter();
    const result = await adapter.saveFile(file);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message.includes("Format gambar")) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof Error && err.message.includes("Ukuran file")) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return handleApiError(err);
  }
}
