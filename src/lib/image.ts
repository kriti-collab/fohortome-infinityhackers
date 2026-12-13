export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_DIMENSION = 1024;

/** Returns a message for the user when the file cannot be used, or null when it is fine. */
export function validateImageFile(file: File): string | null {
  if (!(ACCEPTED_TYPES as readonly string[]).includes(file.type)) {
    return "That file type isn't supported. Please choose a JPG, PNG or WEBP image.";
  }
  if (file.size === 0) return "That file is empty. Please choose another image.";
  if (file.size > MAX_FILE_BYTES) {
    return "That image is larger than 10 MB. Please choose a smaller one.";
  }
  return null;
}

/** Scales a size down so its longest side is at most `max`, keeping the aspect ratio. */
export function fitWithin(width: number, height: number, max = MAX_DIMENSION) {
  const scale = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode failed"));
    };
    img.src = url;
  });
}

/** Resizes the photo to at most 1024px on its longest side and returns it as a JPEG data URL. */
export async function resizeToDataUrl(file: File): Promise<string> {
  const img = await loadImage(file);
  if (!img.naturalWidth || !img.naturalHeight) throw new Error("decode failed");
  const { width, height } = fitWithin(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

function fallbackHash(bytes: Uint8Array): string {
  let a = 0x811c9dc5;
  let b = 0x01000193;
  for (const byte of bytes) {
    a = Math.imul(a ^ byte, 0x01000193) >>> 0;
    b = Math.imul(b + byte, 0x85ebca6b) >>> 0;
  }
  return `f${bytes.length.toString(16)}-${a.toString(16)}-${b.toString(16)}`;
}

/** A fingerprint of the file's exact bytes, used to recognise the same photo being uploaded again. */
export async function fingerprintFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return fallbackHash(new Uint8Array(buffer));
}
