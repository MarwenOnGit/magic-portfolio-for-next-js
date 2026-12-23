import { stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { publicPath } from "./imageSize";

const cache = new Map<string, Promise<string>>();

/**
 * Turns any picture under /public into round pixel art, `size` art pixels wide,
 * as a data URI. Runs while the page is built, so nobody has to draw anything
 * for a new post. Returns null when there is no picture to work with.
 */
export async function pixelBadge(src: string | undefined, size: number): Promise<string | null> {
  if (!src) return null;
  try {
    const file = path.join(process.cwd(), "public", decodeURIComponent(publicPath(src)));
    // the time is part of the key, so a new logo shows up without a restart
    const key = `${file}@${size}@${(await stat(file)).mtimeMs}`;
    if (!cache.has(key)) cache.set(key, pixelate(file, size));
    return await (cache.get(key) as Promise<string>);
  } catch {
    console.warn(`No badge at public${publicPath(src)}: using a letter instead.`);
    return null;
  }
}

async function pixelate(file: string, size: number): Promise<string> {
  const picture = sharp(file)
    .rotate() // phones store photos sideways, this turns them
    .flatten({ background: "#f4f1e9" })
    .resize(size, size, { fit: "cover" });
  // photos need stronger colours at this size, drawings already have the right ones
  if (!file.endsWith(".svg")) picture.modulate({ saturation: 1.2 }).linear(1.12, -15);
  const data = await picture.ensureAlpha().raw().toBuffer();

  // cut the circle by hand: a smooth edge would turn blurry at 3x
  const middle = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (Math.hypot(x - middle, y - middle) > size / 2) data[(y * size + x) * 4 + 3] = 0;
    }
  }

  const png = await sharp(data, { raw: { width: size, height: size, channels: 4 } })
    .png({ palette: true, colours: size > 50 ? 44 : 28, dither: 0 })
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}
