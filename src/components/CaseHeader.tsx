import Link from "next/link";
import styles from "./CaseHeader.module.scss";

interface CaseHeaderProps {
  backHref: string;
  backLabel: string;
  fileLabel: string;
  date?: string;
  tag?: string;
  minutes?: number;
  title: string;
  subtitle?: string;
  stamp: string;
  size?: "l" | "m";
}

// Masthead for a single writeup / note, laid out like the cover of a case file.
export function CaseHeader({
  backHref,
  backLabel,
  fileLabel,
  date,
  tag,
  minutes,
  title,
  subtitle,
  stamp,
  size = "l",
}: CaseHeaderProps) {
  return (
    <header className={styles.masthead}>
      <div className={styles.top}>
        <Link href={backHref} className={`dossier-label ${styles.back}`}>
          ← {backLabel}
        </Link>
        <span className="dossier-label">
          <strong className="dossier-signal">{fileLabel}</strong>
          {date && <> · Filed {date}</>}
          {tag && <> · {tag}</>}
          {minutes && <> · {minutes} min read</>}
        </span>
      </div>
      <hr className="dossier-rule" />
      <div className={styles.titleRow}>
        <h1 className={`dossier-title ${styles.title} ${size === "m" ? styles.titleM : ""}`}>
          {title}
        </h1>
        <span className={`stamp ${styles.stamp}`}>{stamp}</span>
      </div>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      <hr className="dossier-rule" />
    </header>
  );
}
