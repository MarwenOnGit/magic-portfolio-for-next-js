"use client";

import { useState } from "react";
import { PostList } from "@/components/PostList";
import styles from "./TagFilter.module.scss";

interface TagFilterProps {
  /** rows are drawn on the server; this only decides which ones to show */
  items: { slug: string; tags: string[]; row: React.ReactNode }[];
}

// The writeup list with one button per platform.
export function TagFilter({ items }: TagFilterProps) {
  const [active, setActive] = useState<string | null>(null);
  const tags = [...new Set(items.flatMap((item) => item.tags))].sort();

  return (
    <>
      {tags.length > 1 && (
        <div role="group" aria-label="Platform" className={`pixel ${styles.filter}`}>
          {[null, ...tags].map((tag) => (
            <button
              key={tag ?? "all"}
              type="button"
              aria-pressed={active === tag}
              onClick={() => setActive(tag)}
            >
              {tag ?? "All"}
            </button>
          ))}
        </div>
      )}
      <PostList>
        {items.filter((item) => !active || item.tags.includes(active)).map((item) => item.row)}
      </PostList>
    </>
  );
}
