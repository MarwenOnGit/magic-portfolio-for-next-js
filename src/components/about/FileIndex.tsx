"use client";

import { useEffect, useState } from "react";
import styles from "./PersonnelFile.module.scss";

interface FileIndexProps {
  sections: { id: string; label: string; no: string }[];
}

// Sticky "file index" beside the personnel record; marks the section being read.
export function FileIndex({ sections }: FileIndexProps) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      // a section counts as "current" while it crosses the upper third
      { rootMargin: "-20% 0px -65% 0px" },
    );

    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }

    // the last section is too short to ever reach the band; at the very
    // bottom of the page, it's the one being read
    const onScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
      if (atBottom) setActive(sections[sections.length - 1]?.id);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [sections]);

  return (
    <nav className={styles.index} aria-label="File index">
      <span className="dossier-label">
        <span className="dossier-signal">§</span> File index
      </span>
      <ol>
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className={styles.indexLink}
              aria-current={active === s.id ? "location" : undefined}
            >
              <span className={styles.indexNo}>{s.no}</span>
              {s.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
