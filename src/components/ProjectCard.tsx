import Link from "next/link";
import { exhibitLetter, fileDate } from "@/utils/dossier";
import { Mount } from "@/components/Mount";
import styles from "./ProjectCard.module.scss";

interface ProjectCardProps {
  href: string;
  priority?: boolean;
  images: string[];
  title: string;
  content: string;
  description: string;
  exhibitNo: number;
  publishedAt?: string;
  tag?: string;
  link: string;
}

// A note filed as a lettered exhibit: taped-on photo, typed label, FILED stamp.
export const ProjectCard: React.FC<ProjectCardProps> = ({
  href,
  priority,
  images = [],
  title,
  content,
  description,
  exhibitNo,
  publishedAt,
  tag,
  link,
}) => {
  const letter = exhibitLetter(exhibitNo);

  return (
    <article className={styles.exhibit}>
      <Link href={href} className={styles.photo} tabIndex={-1} aria-hidden>
        <span className={styles.tape} />
        {images[0] ? (
          <Mount
            src={images[0]}
            alt=""
            priority={priority}
            sizes="(max-width: 768px) 100vw, 520px"
          />
        ) : (
          <span className={styles.noPhoto}>
            <span className={styles.bigLetter}>{letter}</span>
            <span className="dossier-label">No photographic evidence</span>
          </span>
        )}
      </Link>

      <div className={styles.text}>
        <span className="dossier-label">
          Exhibit <strong className="dossier-signal">{letter}</strong>
          {publishedAt && <> · {fileDate(publishedAt)}</>}
          {tag && <> · {tag}</>}
        </span>
        <h3 className={styles.title} data-exclude-nav>
          <Link href={href}>{title}</Link>
        </h3>
        {description?.trim() && <p className={styles.description}>{description}</p>}
        <div className={styles.links}>
          {content?.trim() && (
            <Link href={href} className={styles.link}>
              Read the note →
            </Link>
          )}
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer" className={styles.link}>
              View project ↗
            </a>
          )}
        </div>
      </div>
      <span className={`stamp ${styles.stamp}`}>Filed</span>
    </article>
  );
};
