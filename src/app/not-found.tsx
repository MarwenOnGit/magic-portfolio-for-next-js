import Link from "next/link";
import styles from "./not-found.module.scss";

export default function NotFound() {
  return (
    <section className={styles.missing}>
      <div className={styles.box} aria-hidden>
        <span className={`art ${styles.back}`} />
        <span className={`art ${styles.front}`} />
        <span className={`pixel ${styles.label}`}>404</span>
      </div>
      <h1>Nothing in this slot.</h1>
      <p>This page was never filed, or it has been moved.</p>
      <Link href="/" className="btn">
        Back to the box
      </Link>
    </section>
  );
}
