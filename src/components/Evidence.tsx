import { getImageSize } from "@/utils/imageSize";
import { ZoomImage } from "./ZoomImage";
import styles from "./Evidence.module.scss";

interface EvidenceProps {
  src: string;
  alt?: string;
  /** replaces the alt-derived caption */
  caption?: string;
  /** count this figure in the article's "Fig. 01, 02…" sequence */
  numbered?: boolean;
  priority?: boolean;
}

// Alt text from pasted screenshots ("image.png", "Pasted image 2026…") isn't a
// caption worth printing.
const junkAlt = /^(image(\.\w+)?|pasted image.*|.*\.(png|jpe?g|webp|gif))$/i;

// A screenshot filed as evidence: shown at its real size (never upscaled or
// cropped), mounted on the page with a typed caption, click to enlarge.
export function Evidence({ src, alt = "", caption, numbered = true, priority }: EvidenceProps) {
  const size = getImageSize(src);
  const text = caption ?? (alt && !junkAlt.test(alt.trim()) ? alt : "");

  return (
    <figure
      className={`${styles.figure} ${size ? styles.sized : ""} ${numbered ? styles.numbered : ""}`}
      // known size: reserve the exact box up front (no layout jump on load)
      style={
        size
          ? ({ "--w": `${size.width}px`, "--r": size.width / size.height } as React.CSSProperties)
          : undefined
      }
    >
      <span className={styles.mount}>
        <ZoomImage src={src} alt={alt} size={size} priority={priority} caption={text} />
      </span>
      <figcaption className={`dossier-label ${styles.caption}`}>{text}</figcaption>
    </figure>
  );
}
