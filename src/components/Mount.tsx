import Image from "next/image";
import { getImageSize } from "@/utils/imageSize";
import styles from "./Mount.module.scss";

interface MountProps {
  src: string;
  alt: string;
  sizes: string;
  /** frame shape; defaults to the picture's own ratio (clamped) */
  ratio?: number;
  priority?: boolean;
  className?: string;
}

// A photo mounted in the file: the whole picture is always shown (never
// cropped), and any space left in the frame is filled with a blurred, dimmed
// copy of the same picture instead of empty bars. Tone is controlled by the
// --photo-filter custom property so parents can "develop" it on hover.
export function Mount({ src, alt, sizes, ratio, priority, className }: MountProps) {
  const size = getImageSize(src);
  const natural = size ? size.width / size.height : 16 / 10;
  const frame = ratio ?? Math.min(Math.max(natural, 1.3), 2.2);

  return (
    <span
      className={`${styles.mount} ${className ?? ""}`}
      style={{ aspectRatio: String(frame) }}
    >
      <Image src={src} alt="" aria-hidden fill sizes={sizes} className={styles.backdrop} />
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={styles.photo}
      />
    </span>
  );
}
