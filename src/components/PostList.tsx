import styles from "./PostList.module.scss";

// Separate from PostRow because the tag filter uses it in the browser, where
// posts can't be read from disk.
export function PostList({ children }: { children: React.ReactNode }) {
  return <ul className={styles.list}>{children}</ul>;
}
