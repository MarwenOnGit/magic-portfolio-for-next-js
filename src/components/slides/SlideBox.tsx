import Link from "next/link";
import { type Post, slideOf } from "@/utils/posts";
import { shortTitle, titleWidth } from "@/utils/titles";
import { Shelf } from "./Shelf";
import { Slide } from "./Slide";
import styles from "./SlideBox.module.scss";

// The box is drawn with twelve slots. The last one in use stays open for the next writeup.
const SLOTS = 12;

// The slide box on the home page: the latest writeups, oldest on the left.
export function SlideBox({ posts }: { posts: Post[] }) {
  const slides = posts.slice(0, SLOTS - 1).reverse();

  return (
    <Shelf slides={slides.length}>
      <div className={styles.box}>
        <div className={`art ${styles.back}`} />
        <ol className={styles.slots}>
          {slides.map((post, i) => {
            const { label, color } = slideOf(post);
            const name = shortTitle(post.metadata.title);

            return (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className={styles.slot}
                  style={{ "--wait": `${i * 45}ms` } as React.CSSProperties}
                >
                  <Slide post={post} className={styles.slide} />
                  <span className={`pixel ${styles.label}`}>
                    <span
                      className={styles.name}
                      style={{ "--width": titleWidth(name) } as React.CSSProperties}
                    >
                      {name}
                    </span>
                    <span style={{ color }}>{label}</span>
                    {post.metadata.rank && <span>#{post.metadata.rank}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
          <li className={styles.open} aria-hidden>
            <span className={`pixel ${styles.label} ${styles.next}`}>Next</span>
          </li>
        </ol>
        <div className={`art ${styles.front}`} />
      </div>
    </Shelf>
  );
}
