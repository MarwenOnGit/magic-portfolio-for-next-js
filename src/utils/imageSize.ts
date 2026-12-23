import fs from "fs";
import path from "path";

export type ImageSize = { width: number; height: number };

const cache = new Map<string, ImageSize | null>();

/**
 * Reads the pixel size of a local image under /public by parsing its header
 * (PNG, JPEG, WebP, GIF). Returns null for remote or unreadable images, so
 * callers can fall back to intrinsic sizing.
 */
export function getImageSize(src: string): ImageSize | null {
  if (!src || !src.startsWith("/")) return null;
  if (cache.has(src)) return cache.get(src)!;

  let size: ImageSize | null = null;
  try {
    const file = path.join(process.cwd(), "public", decodeURIComponent(src.split("?")[0]));
    const fd = fs.openSync(file, "r");
    const buf = Buffer.alloc(64 * 1024);
    const bytes = fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    size = parse(buf.subarray(0, bytes));
  } catch {
    console.warn(`Missing picture: public${src}`);
    return null; // not cached: it may be there a moment later
  }

  cache.set(src, size);
  return size;
}

function parse(b: Buffer): ImageSize | null {
  // PNG: signature + IHDR
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }

  // GIF
  if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF") {
    return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  }

  // WebP: RIFF....WEBP + VP8 / VP8L / VP8X chunk
  if (
    b.length > 30 &&
    b.toString("ascii", 0, 4) === "RIFF" &&
    b.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8 ") {
      return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    }
    if (chunk === "VP8L") {
      const bits = b.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8X") {
      return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
    }
    return null;
  }

  // JPEG: walk segments until a start-of-frame marker
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = b[i + 1];
      const isSOF =
        marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSOF) {
        return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      }
      i += 2 + b.readUInt16BE(i + 2);
    }
  }

  return null;
}
