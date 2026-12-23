import Link from "next/link";
import { firstTag, letterOf, type Post, shortDate, slideOf } from "@/utils/posts";
import { shortTitle, wordWidth } from "@/utils/titles";
import { Badge } from "./slides/Badge";
import { Slide } from "./slides/Slide";
import styles from "./PostList.module.scss";

export type Section = "/blog" | "/work";

// Writeups show their slide, notes just the badge.
export function PostRow({ post, section }: { post: Post; section: Section }) {
  const { metadata, slug } = post;
  const isWriteup = section === "/blog";
  const slide = slideOf(post);
  const title = isWriteup ? shortTitle(metadata.title) : metadata.title;
  const facts = isWriteup
    ? [metadata.os, metadata.rank && `#${metadata.rank}`, shortDate(metadata.publishedAt)]
    : [firstTag(metadata.tag), shortDate(metadata.publishedAt)];

  return (
    <li className={styles.item}>
      <Link href={`${section}/${slug}`} className={styles.row}>
        {isWriteup ? (
          <Slide post={post} className={styles.slide} />
        ) : (
          <Badge src={metadata.badge} letter={letterOf(post)} size={28} className={styles.badge} />
        )}
        <span className={styles.text}>
          <span
            className={`pixel ${styles.title} ${isWriteup ? styles.name : ""}`}
            style={{ "--word": wordWidth(title) } as React.CSSProperties}
          >
            {title}
          </span>
          <span className={`pixel ${styles.facts}`}>
            {isWriteup && slide.label && <span className={styles.label}>{slide.label}</span>}
            {facts.filter(Boolean).map((fact) => (
              <span key={String(fact)}>{fact}</span>
            ))}
          </span>
          <span className={styles.summary}>{metadata.summary}</span>
        </span>
      </Link>
    </li>
  );
}
