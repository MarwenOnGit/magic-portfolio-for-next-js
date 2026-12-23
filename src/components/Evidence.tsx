import { getImageSize, publicPath } from "@/utils/imageSize";
import { ZoomImage } from "./ZoomImage";
import styles from "./Evidence.module.scss";

interface EvidenceProps {
  src?: string;
  alt?: string;
  priority?: boolean;
}

// Alt text from pasted screenshots ("image.png", "Pasted image 2026…") isn't a
// caption worth printing.
const junkAlt = /^(image(\.\w+)?|pasted image.*|.*\.(png|jpe?g|webp|gif))$/i;

// A picture in a post: shown at its real size (never upscaled or cropped), with
// its alt text as the caption, click to enlarge.
export async function Evidence({ src: typed, alt = "", priority }: EvidenceProps) {
  if (!typed) return null;
  const src = publicPath(typed);
  const size = await getImageSize(src);
  const caption = junkAlt.test(alt.trim()) ? "" : alt;

  return (
    <figure
      className={`${styles.figure} ${size ? styles.sized : ""}`}
      // known size: reserve the exact box up front (no layout jump on load)
      style={
        size
          ? ({ "--w": `${size.width}px`, "--r": size.width / size.height } as React.CSSProperties)
          : undefined
      }
    >
      <ZoomImage src={src} alt={caption} size={size} priority={priority} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
