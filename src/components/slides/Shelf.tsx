"use client";

import { useLayoutEffect, useRef } from "react";
import styles from "./SlideBox.module.scss";

// Where the box is wider than the screen it scrolls sideways; start at the newest slide.
export function Shelf({ slides, children }: { slides: number; children: React.ReactNode }) {
  const shelf = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = shelf.current;
    if (el) el.scrollLeft = 88 + 102 * slides - el.clientWidth;
  }, [slides]);

  return (
    <section ref={shelf} className={styles.shelf} aria-label="Writeups">
      {children}
    </section>
  );
}
