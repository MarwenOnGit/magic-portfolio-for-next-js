import Link from "next/link";
import { about, person } from "@/resources";
import styles from "./Closer.module.scss";

// End-of-summary block on the home page: points to the full personnel file.
export function Closer() {
  return (
    <section className={styles.closer}>
      <span className="dossier-label">
        <span className="dossier-signal">§ 03</span> — End of summary
      </span>
      <p className={styles.line}>
        The rest is in the{" "}
        <Link href={about.path} className={styles.inline}>
          personnel file
        </Link>
        .
      </p>
      <div className={styles.actions}>
        <Link href={about.path} className={`${styles.btn} ${styles.solid}`}>
          Open the file →
        </Link>
        <a href="/files/marouan-ben-hmed-cv.pdf" className={styles.btn} download>
          Download CV ↓
        </a>
        <a href={`mailto:${person.email}`} className={styles.btn}>
          Email ↗
        </a>
      </div>
      <span className={`stamp ${styles.stamp}`}>Continued</span>
    </section>
  );
}
