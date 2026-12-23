import { pixelBadge } from "@/utils/badge";
import styles from "./Badge.module.scss";

interface BadgeProps {
  src?: string;
  /** stands in for a missing picture */
  letter: string;
  /** width in art pixels: 28 on a slide, 84 on a post's header */
  size: 28 | 84;
  className?: string;
}

// The round picture on a slide. No picture (yet)? Then a letter stands in.
export async function Badge({ src, letter, size, className = "" }: BadgeProps) {
  const image = await pixelBadge(src, size);

  return (
    <span className={`${styles.badge} ${className}`} aria-hidden>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" />
      ) : (
        <span
          className={`pixel art ${styles.letter}`}
          style={{ backgroundImage: `url("/images/slides/disc-${size}.png")` }}
        >
          {letter}
        </span>
      )}
    </span>
  );
}
