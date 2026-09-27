import Link from "next/link";
import { caseNumber, fileDate, firstTag, shortTitle } from "@/utils/dossier";
import { Mount } from "@/components/Mount";
import styles from "./CaseRow.module.scss";

interface CaseRowProps {
  post: any;
  caseNo: number;
}

// One line of the case index. Hovering inverts the row and pops the evidence
// photo out beside the title.
export function CaseRow({ post, caseNo }: CaseRowProps) {
  const tag = firstTag(post.metadata.tag);

  return (
    <Link href={`/blog/${post.slug}`} className={styles.row}>
      <span className={styles.no}>{caseNumber(caseNo)}</span>
      <span className={styles.main}>
        <span className={styles.title}>{shortTitle(post.metadata.title)}</span>
        {post.metadata.summary && <span className={styles.summary}>{post.metadata.summary}</span>}
      </span>
      <span className={`dossier-label ${styles.meta}`}>
        {tag && <span>{tag}</span>}
        <span>{fileDate(post.metadata.publishedAt)}</span>
      </span>
      <span className={styles.arrow} aria-hidden>
        →
      </span>
      {post.metadata.image && (
        <span className={styles.preview} aria-hidden>
          <Mount src={post.metadata.image} alt="" sizes="260px" />
        </span>
      )}
    </Link>
  );
}
