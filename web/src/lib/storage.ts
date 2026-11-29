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
const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2MB

class LocalStorageAdapter implements StorageAdapter {
  async saveFile(file: File): Promise<UploadResult> {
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
        : "jpg";
    const filename = `part-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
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

export function getStorageAdapter(): StorageAdapter {
  return new LocalStorageAdapter();
}
