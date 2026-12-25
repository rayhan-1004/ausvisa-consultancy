import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

// On Vercel serverless functions, /var/task is read-only; /tmp provides temporary per-instance storage for demo only.
// Local / VPS deployments persist to <project>/storage/documents (outside public/).
const STORAGE_ROOT = process.env.VERCEL
  ? path.join("/tmp", "ausvisa-documents")
  : path.join(process.cwd(), "storage", "documents");
const SAFE_STORED_NAME_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|jpg|png)$/i;

export type ValidatedFileResult =
  | {
      ok: true;
      mimeType: "application/pdf" | "image/jpeg" | "image/png";
      extension: ".pdf" | ".jpg" | ".png";
    }
  | {
      ok: false;
      status: 400 | 413;
      error: string;
    };

function detectMagicType(
  buffer: Buffer
): {
  mimeType: "application/pdf" | "image/jpeg" | "image/png";
  extension: ".pdf" | ".jpg" | ".png";
} | null {
  if (buffer.length < 8) return null;

  // PDF: %PDF-
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  ) {
    return { mimeType: "application/pdf", extension: ".pdf" };
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: "image/jpeg", extension: ".jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: "image/png", extension: ".png" };
  }

  return null;
}

const ALLOWED_MIMES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);

/**
 * Validates size (<= 10 MB), declared MIME type, AND binary magic-byte signature.
 */
export function validateUploadedFile(
  declaredMime: string,
  sizeBytes: number,
  buffer: Buffer
): ValidatedFileResult {
  if (sizeBytes <= 0 || buffer.length === 0) {
    return {
      ok: false,
      status: 400,
      error: "File is empty. Please choose a valid PDF, JPG, or PNG file. (খালি ফাইল গ্রহণযোগ্য নয়।)",
    };
  }

  if (sizeBytes > MAX_DOCUMENT_SIZE_BYTES || buffer.length > MAX_DOCUMENT_SIZE_BYTES) {
    return {
      ok: false,
      status: 413,
      error:
        "File exceeds the 10 MB maximum limit. Please compress and try again. (ফাইলের আকার ১০ মেগাবাইটের বেশি হতে পারবে না।)",
    };
  }

  const normalizedMime = declaredMime.toLowerCase().trim();
  if (!ALLOWED_MIMES.has(normalizedMime)) {
    return {
      ok: false,
      status: 400,
      error:
        "Only PDF, JPG/JPEG, and PNG files are allowed. (শুধুমাত্র PDF, JPG অথবা PNG ফাইল আপলোড করা যাবে।)",
    };
  }

  const detected = detectMagicType(buffer);
  if (!detected) {
    return {
      ok: false,
      status: 400,
      error:
        "Invalid file signature. Only authentic PDF, JPG, or PNG files are accepted. (অবৈধ ফাইল ফরম্যাট — সঠিক PDF, JPG বা PNG ফাইল দিন।)",
    };
  }

  const mimeMatches =
    (detected.mimeType === "application/pdf" &&
      normalizedMime === "application/pdf") ||
    (detected.mimeType === "image/jpeg" &&
      (normalizedMime === "image/jpeg" || normalizedMime === "image/jpg")) ||
    (detected.mimeType === "image/png" && normalizedMime === "image/png");

  if (!mimeMatches) {
    return {
      ok: false,
      status: 400,
      error:
        "File content does not match its declared type. Please upload a valid PDF, JPG, or PNG file.",
    };
  }

  return {
    ok: true,
    mimeType: detected.mimeType,
    extension: detected.extension,
  };
}

/**
 * Storage abstraction (local private disk outside `public/`).
 * Swap saveDocument / readDocument / deleteDocument here for Cloudflare R2 or AWS S3
 * in production without modifying any API route.
 */
export async function saveDocument(
  buffer: Buffer,
  extension: ".pdf" | ".jpg" | ".png"
): Promise<{ storedName: string }> {
  await fs.mkdir(STORAGE_ROOT, { recursive: true });
  const storedName = `${crypto.randomUUID()}${extension}`;
  const fullPath = path.join(STORAGE_ROOT, storedName);
  await fs.writeFile(fullPath, buffer);
  return { storedName };
}

export async function readDocument(storedName: string): Promise<Buffer> {
  if (!SAFE_STORED_NAME_REGEX.test(storedName)) {
    throw new Error("Invalid stored document identifier.");
  }
  const fullPath = path.join(STORAGE_ROOT, storedName);
  return fs.readFile(fullPath);
}

export async function deleteDocument(storedName: string): Promise<void> {
  if (!SAFE_STORED_NAME_REGEX.test(storedName)) {
    return;
  }
  const fullPath = path.join(STORAGE_ROOT, storedName);
  try {
    await fs.unlink(fullPath);
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code !== "ENOENT") {
      throw error;
    }
  }
}

export function sanitizeDownloadFilename(name: string): string {
  const cleaned = name
    .replace(/[\r\n"\\/:*?<>|]/g, "_")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || "document";
}
