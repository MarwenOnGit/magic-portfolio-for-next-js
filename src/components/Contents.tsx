"use client";

import { useEffect, useRef, useState } from "react";
import type { Heading } from "@/utils/mdxPlugins";
import styles from "./Contents.module.scss";

// The contents list beside a post; marks the section being read. On small
// screens it folds away behind a button.
export function Contents({ entries }: { entries: Heading[] }) {
  const [active, setActive] = useState(entries[0]?.id);
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const headings = entries
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    // current = the last heading that has reached the top of the screen
    const update = () => {
      const passed = headings.filter((el) => el.getBoundingClientRect().top <= 100);
      setActive((passed.at(-1) ?? headings[0])?.id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [entries]);

  // a list taller than the screen follows along
  useEffect(() => {
    const el = list.current;
    const link = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && link) el.scrollTop = link.offsetTop - el.clientHeight / 2;
  }, [active]);

  if (entries.length < 2) return <div />;

  return (
    <nav className={`pixel ${styles.contents}`} aria-label="On this page">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        On this page
      </button>
      <ol ref={list} data-open={open}>
        {entries.map(({ id, label, sub }) => (
          <li key={id} className={sub ? styles.sub : undefined}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
