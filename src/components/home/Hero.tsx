import Image from "next/image";
import Link from "next/link";
import { about, home, person } from "@/resources";
import styles from "./Hero.module.scss";

const rankStamp = "Top 5 · HTB Tunisia";

export function Hero() {
  const base = person.location.split("/").pop()?.replace(/_/g, " ");

  const facts = [
    { k: "Role", v: person.role },
    { k: "Base", v: base },
    { k: "Languages", v: person.languages?.join(" / ") },
    { k: "Status", v: "Active" },
  ].filter((f) => f.v);

  return (
    <section className={styles.hero}>
      <div className={styles.topline}>
        <span className="dossier-label">
          Personnel file <span className="dossier-signal">/</span> <strong>Offensive security</strong>
        </span>
        <span className="dossier-label">
          Classification: <span className={styles.classified}>Public</span>
        </span>
      </div>
      <hr className="dossier-rule" />

      <div className={styles.subjectRow}>
        <span className={`dossier-label ${styles.subjectLabel}`}>Subject</span>
        <h1 className={`dossier-title ${styles.subject}`}>{person.name}</h1>
        <span className={`stamp ${styles.stamp}`}>{rankStamp}</span>
      </div>
      <hr className="dossier-rule" />

      <div className={styles.body}>
        <figure className={styles.photo}>
          <span className={styles.clip} aria-hidden />
          <Image
            src={person.avatar}
            alt={`Photo of ${person.name}`}
            width={320}
            height={400}
            priority
          />
          <figcaption className="dossier-label">Fig. 1 — subject, photo on file</figcaption>
        </figure>

        <div className={styles.text}>
          <p className={styles.headline}>{home.headline}</p>
          <p className={styles.hint + " dossier-label"}>
            <span className={styles.hintHover}>↑ Hover the bars to declassify</span>
            <span className={styles.hintTap}>↑ Tap the bars to declassify</span>
          </p>
          <p className={styles.subline}>{home.subline}</p>

          <dl className={styles.facts}>
            {facts.map((f) => (
              <div key={f.k} className={styles.fact}>
                <dt className="dossier-label">{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>

          <Link href={about.path} className={styles.cta}>
            Open the full file <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
