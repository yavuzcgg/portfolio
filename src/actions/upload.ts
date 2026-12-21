"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { verifySession } from "@/lib/auth";

export type UploadState = { url?: string; error?: string };

const MAX_SIZE = 4 * 1024 * 1024; // 4MB

// Uzantıyı MIME'dan türetiyoruz; kullanıcının gönderdiği dosya adı hiç kullanılmaz
// (path traversal / çakışma riski kalmasın diye).
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

// Prod'da /app/uploads (kalıcı volume, Caddy sunar),
// lokalde public/uploads (next dev sunar).
// turbopackIgnore: yol çalışma anında belli olur; Turbopack bunu "projenin her
// yeri" sayıp tüm projeyi (public/ dahil) standalone çıktıya kopyalamasın.
const UPLOAD_DIR =
  process.env.UPLOAD_DIR ??
  path.join(/* turbopackIgnore: true */ process.cwd(), "public", "uploads");

export async function uploadImage(
  _prev: UploadState,
  formData: FormData,
): Promise<UploadState> {
  if (!(await verifySession())) return { error: "Oturum geçersiz" };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Dosya seçilmedi" };
  }
  if (file.size > MAX_SIZE) return { error: "Dosya 4MB'den büyük" };

  const ext = ALLOWED[file.type];
  if (!ext) return { error: "Sadece JPEG/PNG/WebP/AVIF" };

  try {
    await mkdir(/* turbopackIgnore: true */ UPLOAD_DIR, { recursive: true });
    const name = `${randomUUID()}.${ext}`;
    await writeFile(
      path.join(/* turbopackIgnore: true */ UPLOAD_DIR, name),
      Buffer.from(await file.arrayBuffer()),
    );
    return { url: `/uploads/${name}` };
  } catch {
    return { error: "Yükleme başarısız" };
  }
}
