import { letterOf, type Post, slideOf } from "@/utils/posts";
import { Badge } from "./Badge";
import styles from "./Slide.module.scss";

// Which of the four outlines a drop gets. Always the same one for the same post.
const shapeOf = (slug: string) => [...slug].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 4;

// One upright slide: the machine's badge on the frosted end, its blood on the glass.
export function Slide({ post, className = "" }: { post: Post; className?: string }) {
  const { drop } = slideOf(post);

  return (
    <span
      className={`art ${styles.slide} ${className}`}
      style={{ backgroundPosition: `${shapeOf(post.slug) * -90}px ${(drop - 1) * -198}px` }}
      aria-hidden
    >
      <Badge src={post.metadata.badge} letter={letterOf(post)} size={28} className={styles.badge} />
    </span>
  );
}
