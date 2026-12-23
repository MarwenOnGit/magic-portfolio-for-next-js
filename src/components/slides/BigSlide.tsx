import { titleWidth } from "@/utils/titles";
import { Badge } from "./Badge";
import styles from "./BigSlide.module.scss";

export interface Fact {
  label: string;
  value?: string;
  color?: string;
}

interface BigSlideProps {
  title: string;
  /** facts without a value are left out */
  facts: Fact[];
  badge?: string;
  /** stands in for a missing badge */
  letter?: string;
  /** size of the blood pool, 1 to 5; leave it out for a clean slide */
  drop?: number;
}

// The top of every post and of the about page: a slide lying on the table.
// On phones it stands upright, like the ones in the box.
export function BigSlide({ title, facts, badge, letter = title.charAt(0), drop }: BigSlideProps) {
  return (
    <header
      className={`${styles.slide} ${drop ? "" : styles.clean}`}
      style={{ "--drop": (drop ?? 1) - 1 } as React.CSSProperties}
    >
      <div className={styles.frost}>
        <Badge src={badge} letter={letter} size={84} />
      </div>
      <div className={`pixel ${styles.glass}`}>
        <h1
          className={styles.title}
          style={{ "--width": titleWidth(title) } as React.CSSProperties}
        >
          {title}
        </h1>
        <dl className={styles.facts}>
          {facts
            .filter((fact) => fact.value)
            .map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd style={{ color: fact.color }}>{fact.value}</dd>
              </div>
            ))}
        </dl>
      </div>
      {drop && <span className={`art ${styles.blood}`} aria-hidden />}
    </header>
  );
}
