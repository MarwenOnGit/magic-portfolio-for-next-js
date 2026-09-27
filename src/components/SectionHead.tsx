import Link from "next/link";
import styles from "./SectionHead.module.scss";

interface SectionHeadProps {
  index?: string;
  kicker: string;
  title: string;
  count?: number;
  unit?: string;
  href?: string;
  linkLabel?: string;
  as?: "h1" | "h2";
}

// "§ 01 — Case files / RECENT CASES ........ 08 files · View all →"
export function SectionHead({
  index,
  kicker,
  title,
  count,
  unit = "files",
  href,
  linkLabel = "View all",
  as: Tag = "h2",
}: SectionHeadProps) {
  return (
    <div className={styles.head}>
      <div className={styles.top}>
        <span className="dossier-label">
          <span className="dossier-signal">§{index ? ` ${index}` : ""}</span> — {kicker}
        </span>
        <span className="dossier-label">
          {count !== undefined && (
            <>
              <strong>{String(count).padStart(2, "0")}</strong> {unit}
            </>
          )}
          {href && (
            <>
              {count !== undefined && " · "}
              <Link href={href} className={styles.link}>
                {linkLabel} →
              </Link>
            </>
          )}
        </span>
      </div>
      <Tag className={`dossier-title ${styles.title}`} data-exclude-nav>
        {title}
      </Tag>
      <hr className="dossier-rule" />
    </div>
  );
}
