import { Icon, Meta, Schema } from "@once-ui-system/core";
import article from "@/components/Article.module.scss";
import { Contents } from "@/components/Contents";
import { BigSlide } from "@/components/slides/BigSlide";
import { about, baseURL, person, social } from "@/resources";
import styles from "./about.module.scss";

export function generateMetadata() {
  return Meta.generate({
    title: about.title,
    description: about.description,
    baseURL,
    image: "/og/about.png",
    path: about.path,
  });
}

// The words are in content.tsx; each section has its own `display` switch there.
export default function About() {
  const { intro, work, studies, technical, calendar } = about;
  const sections = [
    { id: "intro", label: intro.title, show: intro.display },
    { id: "experience", label: work.title, show: work.display },
    { id: "studies", label: studies.title, show: studies.display },
    { id: "skills", label: technical.title, show: technical.display },
    { id: "contact", label: "Contact", show: true },
  ].filter((section) => section.show);

  return (
    <>
      <Schema
        as="webPage"
        baseURL={baseURL}
        title={about.title}
        description={about.description}
        path={about.path}
        image="/og/about.png"
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <BigSlide
        title={person.name}
        facts={about.facts}
        badge={about.avatar.display ? person.avatar : undefined}
      />
      <div className={article.read}>
        <Contents
          entries={
            about.tableOfContent.display
              ? sections.map(({ id, label }) => ({ id, label, sub: false }))
              : []
          }
        />
        <article className={article.article}>
          {intro.display && (
            <>
              <h2 id="intro">{intro.title}</h2>
              <p>{intro.description}</p>
            </>
          )}

          {work.display && (
            <>
              <h2 id="experience">{work.title}</h2>
              {work.experiences.map((job) => (
                <div key={`${job.company}-${job.role}`} className={styles.entry}>
                  <h3>{job.company}</h3>
                  <p className={styles.when}>
                    {job.role}, {job.timeframe}
                  </p>
                  <ul>
                    {job.achievements.map((achievement, i) => (
                      <li key={i}>{achievement}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </>
          )}

          {studies.display && (
            <>
              <h2 id="studies">{studies.title}</h2>
              {studies.institutions.map((school) => (
                <div key={school.name} className={styles.entry}>
                  <h3>{school.name}</h3>
                  <p>{school.description}</p>
                </div>
              ))}
            </>
          )}

          {technical.display && (
            <>
              <h2 id="skills">{technical.title}</h2>
              {technical.skills.map((skill) => (
                <div key={skill.title} className={styles.entry}>
                  <h3>{skill.title}</h3>
                  {skill.description && <p>{skill.description}</p>}
                  {skill.tags && skill.tags.length > 0 && (
                    <div className={`pixel ${styles.tags}`}>
                      {skill.tags.map((tag) => (
                        <span key={tag.name}>
                          {tag.icon && <Icon name={tag.icon} size="xs" />}
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </>
          )}

          <h2 id="contact">Contact</h2>
          <div className={styles.links}>
            <a className="btn btn-blood" href={person.cv}>
              Read my CV
            </a>
            {social
              .filter((item) => item.link)
              .map((item) => (
                <a key={item.name} className="btn" href={item.link}>
                  {item.name}
                </a>
              ))}
            {calendar.display && (
              <a className="btn" href={calendar.link}>
                Schedule a call
              </a>
            )}
          </div>
        </article>
      </div>
    </>
  );
}
