import path from "node:path";
import sharp from "sharp";

export type ImageSize = { width: number; height: number };

/** "images/a.png", "/public/images/a.png" and "../public/images/a.png" all mean "/images/a.png". */
export const publicPath = (src: string) =>
  /^([a-z]+:|\/\/)/i.test(src) ? src : src.replace(/^(\.{0,2}\/)*(public\/)?/, "/");

/** The size of a picture under /public, or null for one from another site. */
export async function getImageSize(src: string): Promise<ImageSize | null> {
  if (!/^\/[^/]/.test(src)) return null;
  try {
    const file = path.join(process.cwd(), "public", decodeURIComponent(src.split("?")[0]));
    const { width = 0, height = 0, orientation = 1 } = await sharp(file).metadata();
    // phones store photos sideways, with a note on how to turn them
    return orientation > 4 ? { width: height, height: width } : { width, height };
  } catch {
    const problem = `public${src.replaceAll("%20", " ")} is missing or not a picture`;
    // better no new version of the site than one with a hole in it
    if (process.env.NEXT_PHASE === "phase-production-build") throw new Error(problem);
    console.warn(problem);
    return null;
  }
}
