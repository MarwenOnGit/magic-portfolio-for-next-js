import Image from "next/image";
import Link from "next/link";
import { caseNumber, fileDate, firstTag, shortTitle } from "@/utils/dossier";
import styles from "./Post.module.scss";

interface PostProps {
  post: any;
  caseNo: number;
  thumbnail: boolean;
}

// A writeup as a case-file folder: numbered tab, evidence photo, ROOTED stamp.
export default function Post({ post, caseNo, thumbnail }: PostProps) {
  const tag = firstTag(post.metadata.tag);

  return (
    <Link href={`/blog/${post.slug}`} className={styles.card}>
      <span className={styles.tab}>Case {caseNumber(caseNo)}</span>
      <div className={styles.sheet}>
        {post.metadata.image && thumbnail && (
          <div className={styles.photo}>
            <Image
              src={post.metadata.image}
              alt={`Thumbnail of ${post.metadata.title}`}
              fill
              sizes="(max-width: 768px) 100vw, 480px"
            />
          </div>
        )}
        <span className={`stamp ${styles.stamp}`}>Rooted</span>
        <span className="dossier-label">
          {fileDate(post.metadata.publishedAt)}
          {tag && (
            <>
              {" · "}
              <span className="dossier-signal">{tag}</span>
            </>
          )}
        </span>
        <h3 className={styles.title}>{shortTitle(post.metadata.title)}</h3>
        {(post.metadata.subtitle || post.metadata.summary) && (
          <p className={styles.summary}>{post.metadata.subtitle || post.metadata.summary}</p>
        )}
        <span className={`dossier-label ${styles.open}`}>Open case →</span>
      </div>
    </Link>
  );
}
