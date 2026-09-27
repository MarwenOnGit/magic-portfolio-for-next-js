"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ImageSize } from "@/utils/imageSize";
import styles from "./Evidence.module.scss";

interface ZoomImageProps {
  src: string;
  alt: string;
  size: ImageSize | null;
  caption?: string;
  priority?: boolean;
}

// Inline image that opens full-size in an overlay (click, Enter/Space; Esc or
// click to close).
export function ZoomImage({ src, alt, size, caption, priority }: ZoomImageProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prevOverflow = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    close.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      trigger.current?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        onClick={() => setOpen(true)}
        aria-label={alt ? `Enlarge image: ${alt}` : "Enlarge image"}
      >
        {size ? (
          <Image
            src={src}
            alt={alt}
            width={size.width}
            height={size.height}
            priority={priority}
            sizes="(max-width: 768px) 100vw, 768px"
            className={styles.image}
          />
        ) : (
          // remote image of unknown size: let the browser size it
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} loading="lazy" className={styles.image} />
        )}
      </button>

      {open &&
        createPortal(
          <div
            className={styles.overlay}
            role="dialog"
            aria-modal="true"
            aria-label={alt || "Enlarged image"}
            onClick={() => setOpen(false)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} className={styles.full} />
            <div className={styles.overlayBar}>
              <span className="dossier-label">{caption || "Evidence"}</span>
              <button ref={close} type="button" className={styles.close}>
                Close ✕
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
