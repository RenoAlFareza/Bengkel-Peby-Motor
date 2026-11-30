import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export interface UploadResult {
  url: string;
  filename: string;
  driver: "local" | "supabase";
}

export interface StorageAdapter {
  saveFile(file: File): Promise<UploadResult>;
}

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_SIZE_BYTES = 2 * 1024 * 1024;

function validateAndNameFile(file: File): { filename: string } {
  if (!ALLOWED_MIME.has(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, atau WEBP.");
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error("Ukuran file maksimal 2 MB.");
  }

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
      ? "webp"
      : file.type === "image/avif"
      ? "avif"
      : "jpg";
  const filename = `part-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  return { filename };
}

class LocalStorageAdapter implements StorageAdapter {
  async saveFile(file: File): Promise<UploadResult> {
    const { filename } = validateAndNameFile(file);
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(uploadsDir, filename), bytes);

    return {
      url: `/uploads/${filename}`,
      filename,
      driver: "local",
    };
  }
}

class SupabaseStorageAdapter implements StorageAdapter {
  async saveFile(file: File): Promise<UploadResult> {
    const { filename } = validateAndNameFile(file);
    const baseUrl = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "spare-parts";

    if (!baseUrl || !serviceRoleKey) {
      throw new Error(
        "SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi untuk STORAGE_DRIVER=supabase."
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const uploadUrl = `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodeURIComponent(filename)}`;
    const res = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        "Content-Type": file.type,
        "x-upsert": "true",
      },
      body: bytes,
    });

    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`Gagal mengunggah ke Supabase Storage (${res.status}): ${detail}`);
    }

    return {
      url: `${baseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodeURIComponent(filename)}`,
      filename,
      driver: "supabase",
    };
  }
}

export function getStorageAdapter(): StorageAdapter {
  if (process.env.STORAGE_DRIVER === "supabase") {
    return new SupabaseStorageAdapter();
  }
  return new LocalStorageAdapter();
}
