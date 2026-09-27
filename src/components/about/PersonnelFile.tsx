import Image from "next/image";
import Link from "next/link";
import { Icon } from "@once-ui-system/core";
import { about, blog, person, social, work } from "@/resources";
import { getPosts } from "@/utils/utils";
import { FileIndex } from "./FileIndex";
import styles from "./PersonnelFile.module.scss";

const cvHref = "/files/marouan-ben-hmed-cv.pdf";
const rankLine = "Top 5 · HackTheBox Tunisia · 70+ machines solved";

// "https://github.com/MarwenOnGit" -> "github.com/MarwenOnGit", "mailto:x@y" -> "x@y"
function handle(link: string) {
  return link.replace(/^mailto:/, "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

// The About page as a personnel record: identification block, statement,
// studies, capabilities and contact channels, with a sticky file index.
export function PersonnelFile() {
  const writeups = getPosts(["src", "app", "blog", "posts"]).length;
  const notes = getPosts(["src", "app", "work", "projects"]).length;
  const base = person.location.split("/").pop()?.replace(/_/g, " ");
  const channels = social.filter((s) => s.link);

  const sections = [
    { id: "identification", label: "Identification", show: true },
    { id: "statement", label: about.intro.title, show: about.intro.display },
    { id: "experience", label: about.work.title, show: about.work.display },
    { id: "studies", label: about.studies.title, show: about.studies.display },
    { id: "capabilities", label: about.technical.title, show: about.technical.display },
    { id: "contact", label: "Contact", show: channels.length > 0 },
  ]
    .filter((s) => s.show)
    .map((s, i) => ({ ...s, no: String(i + 1).padStart(2, "0") }));
  const no = (id: string) => sections.find((s) => s.id === id)?.no ?? "";

  const facts = [
    { k: "Standing", v: rankLine, wide: true },
    { k: "Base of operations", v: base },
    { k: "Languages", v: person.languages?.join(" / ") },
  ].filter((f) => f.v);

  return (
    <div className={styles.file}>
      {about.tableOfContent.display && <FileIndex sections={sections} />}

      <div className={styles.body}>
        {/* ---- identification ------------------------------------------ */}
        <section id="identification" className={styles.section}>
          <div className={styles.topline}>
            <span className="dossier-label">
              Personnel record <span className="dossier-signal">/</span> File Nº{" "}
              <strong>0x6D</strong>
            </span>
            <span className="dossier-label">
              Classification: <span className={styles.classified}>Public</span>
            </span>
          </div>
          <hr className="dossier-rule" />

          <div className={styles.id}>
            {about.avatar.display && (
              <figure className={styles.booking}>
                <div className={styles.ruler} aria-hidden>
                  {[190, 180, 170, 160, 150].map((cm) => (
                    <span key={cm}>{cm}</span>
                  ))}
                </div>
                <div className={styles.mug}>
                  <Image
                    src={person.avatar}
                    alt={`Photo of ${person.name}`}
                    width={300}
                    height={300}
                    priority
                  />
                  <span className={`stamp ${styles.stamp}`}>Top 5 · HTB TN</span>
                </div>
                <figcaption className={styles.placard}>
                  <strong>{person.name}</strong>
                  <span>
                    0x6D · {base?.toUpperCase()} · {new Date().getFullYear()}
                  </span>
                </figcaption>
              </figure>
            )}

            <div className={styles.idText}>
              <span className="dossier-label">
                <span className="status-dot" /> Subject — status: <strong>active</strong>
              </span>
              <h1 className={`dossier-title ${styles.name}`}>{person.name}</h1>
              <p className={styles.role}>{person.role}</p>

              <dl className={styles.facts}>
                {facts.map((f) => (
                  <div key={f.k} className={`${styles.fact} ${"wide" in f ? styles.wide : ""}`}>
                    <dt className="dossier-label">{f.k}</dt>
                    <dd>{f.v}</dd>
                  </div>
                ))}
              </dl>

              <div className={styles.actions}>
                <a href={cvHref} className={`${styles.btn} ${styles.btnSolid}`} download>
                  <Icon name="document" size="xs" /> Download CV
                </a>
                {channels.map((item) => (
                  <a
                    key={item.name}
                    href={item.link}
                    className={styles.btn}
                    {...(item.link.startsWith("mailto:")
                      ? {}
                      : { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    <Icon name={item.icon} size="xs" /> {item.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---- statement ------------------------------------------------ */}
        {about.intro.display && (
          <section id="statement" className={styles.section}>
            <SectionTitle no={no("statement")} kicker="Subject statement" title={about.intro.title} />
            <div className={styles.statement}>
              <div className={styles.prose}>{about.intro.description}</div>
              <dl className={styles.stats}>
                <div>
                  <dt className="dossier-label">National rank · HTB</dt>
                  <dd>Top 5</dd>
                </div>
                <div>
                  <dt className="dossier-label">Machines solved</dt>
                  <dd>70+</dd>
                </div>
                <div>
                  <dt className="dossier-label">
                    <Link href={blog.path}>Writeups filed →</Link>
                  </dt>
                  <dd>{String(writeups).padStart(2, "0")}</dd>
                </div>
                <div>
                  <dt className="dossier-label">
                    <Link href={work.path}>Notes filed →</Link>
                  </dt>
                  <dd>{String(notes).padStart(2, "0")}</dd>
                </div>
              </dl>
            </div>
          </section>
        )}

        {/* ---- experience (optional, off by default) --------------------- */}
        {about.work.display && (
          <section id="experience" className={styles.section}>
            <SectionTitle no={no("experience")} kicker="Service record" title={about.work.title} />
            <ol className={styles.timeline}>
              {about.work.experiences.map((exp, i) => (
                <li key={`${exp.company}-${i}`} className={styles.entry}>
                  <span className={`dossier-label ${styles.entryNo}`}>
                    REC-{String(i + 1).padStart(2, "0")} · {exp.timeframe}
                  </span>
                  <h3 className={styles.entryTitle}>{exp.company}</h3>
                  <p className={styles.entryRole}>{exp.role}</p>
                  <ul className={styles.achievements}>
                    {exp.achievements.map((a, j) => (
                      <li key={j}>{a}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* ---- studies -------------------------------------------------- */}
        {about.studies.display && (
          <section id="studies" className={styles.section}>
            <SectionTitle no={no("studies")} kicker="Training history" title={about.studies.title} />
            <ol className={styles.timeline}>
              {about.studies.institutions.map((inst, i) => (
                <li key={`${inst.name}-${i}`} className={styles.entry}>
                  <span className={`dossier-label ${styles.entryNo}`}>
                    EDU-{String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className={styles.entryTitle}>{inst.name}</h3>
                  <p className={styles.entryText}>{inst.description}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* ---- capabilities --------------------------------------------- */}
        {about.technical.display && (
          <section id="capabilities" className={styles.section}>
            <SectionTitle
              no={no("capabilities")}
              kicker="Known capabilities"
              title={about.technical.title}
            />
            <div className={styles.caps}>
              {about.technical.skills.map((skill, i) => (
                <article key={`${skill.title}-${i}`} className={styles.cap}>
                  <span className={`dossier-label ${styles.capNo}`}>
                    CAP-{String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className={styles.capTitle}>{skill.title}</h3>
                  {skill.description && <p className={styles.capText}>{skill.description}</p>}
                  {skill.tags && skill.tags.length > 0 && (
                    <ul className={styles.tags}>
                      {skill.tags.map((tag) => (
                        <li key={tag.name} className={styles.tag}>
                          {tag.icon && <Icon name={tag.icon} size="xs" />}
                          {tag.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ---- contact -------------------------------------------------- */}
        {channels.length > 0 && (
          <section id="contact" className={styles.section}>
            <SectionTitle no={no("contact")} kicker="Open channels" title="Contact" />
            <div className={styles.channels}>
              {channels.map((item) => (
                <a
                  key={item.name}
                  href={item.link}
                  className={styles.channel}
                  {...(item.link.startsWith("mailto:")
                    ? {}
                    : { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <Icon name={item.icon} size="m" />
                  <span className={styles.channelName}>{item.name}</span>
                  <span className={styles.channelHandle}>{handle(item.link)}</span>
                  <span className={styles.channelArrow} aria-hidden>
                    ↗
                  </span>
                </a>
              ))}
              <a href={cvHref} className={styles.channel} download>
                <Icon name="document" size="m" />
                <span className={styles.channelName}>Curriculum vitae</span>
                <span className={styles.channelHandle}>PDF</span>
                <span className={styles.channelArrow} aria-hidden>
                  ↓
                </span>
              </a>
              {about.calendar.display && (
                <a
                  href={about.calendar.link}
                  className={styles.channel}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="calendar" size="m" />
                  <span className={styles.channelName}>Schedule a call</span>
                  <span className={styles.channelHandle}>{handle(about.calendar.link)}</span>
                  <span className={styles.channelArrow} aria-hidden>
                    ↗
                  </span>
                </a>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function SectionTitle({ no, kicker, title }: { no: string; kicker: string; title: string }) {
  return (
    <div className={styles.sectionHead}>
      <span className="dossier-label">
        <span className="dossier-signal">§ {no}</span> — {kicker}
      </span>
      <h2 className={`dossier-title ${styles.sectionTitle}`}>{title}</h2>
      <hr className="dossier-rule" />
    </div>
  );
}
