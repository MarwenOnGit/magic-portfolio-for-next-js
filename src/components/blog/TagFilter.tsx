"use client";

import { useRouter, usePathname } from "next/navigation";
import styles from "./TagFilter.module.scss";

interface TagFilterProps {
  tags: string[];
  activeTag: string | null;
}

export function TagFilter({ tags, activeTag }: TagFilterProps) {
  const pathname = usePathname();
  const router = useRouter();

  if (tags.length === 0) return null;

  const setTag = (tag: string | null) => {
    if (tag) {
      router.push(`${pathname}?tag=${encodeURIComponent(tag)}`);
    } else {
      router.push(pathname);
    }
  };

  return (
    <div className={styles.filter}>
      <span className="dossier-label">Filter by source:</span>
      <button
        type="button"
        className={styles.chip}
        aria-pressed={activeTag === null}
        onClick={() => setTag(null)}
      >
        All
      </button>
      {tags.map((tag) => (
        <button
          type="button"
          key={tag}
          className={styles.chip}
          aria-pressed={activeTag === tag}
          onClick={() => setTag(activeTag === tag ? null : tag)}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
