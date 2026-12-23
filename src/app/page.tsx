import { Meta, Schema } from "@once-ui-system/core";
import Link from "next/link";
import { Mailchimp } from "@/components";
import { SlideBox } from "@/components/slides/SlideBox";
import { about, baseURL, home, person, routes, sameAs } from "@/resources";
import { getNotes, getWriteups } from "@/utils/posts";
import styles from "./page.module.scss";

export function generateMetadata() {
  return Meta.generate({
    title: home.title,
    description: home.description,
    baseURL,
    path: home.path,
    image: "/og/home.png",
  });
}

export default function Home() {
  const writeups = routes["/blog"] ? getWriteups() : [];
  // oldest first, in the order they were built
  const tools = routes["/work"]
    ? getNotes()
        .filter((note) => note.metadata.tool)
        .reverse()
    : [];

  return (
    <>
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        image="/og/home.png"
        sameAs={Object.values(sameAs)}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />

      <section className={styles.hero}>
        <h1 className={`art ${styles.name}`}>
          <span className="sr-only">{person.name}</span>
        </h1>
        <span className={`art ${styles.fallingDrop}`} aria-hidden />
        <div className={styles.intro}>
          <p>{home.intro}</p>
          <div className={styles.buttons}>
            <a className="btn btn-blood" href={person.cv}>
              Read my CV
            </a>
            {writeups[0] && (
              <Link className="btn" href={`/blog/${writeups[0].slug}`}>
                Latest writeup
              </Link>
            )}
          </div>
        </div>
      </section>

      {writeups.length > 0 && (
        <>
          <SlideBox posts={writeups} />
          <p className={styles.legend}>{home.legend}</p>
        </>
      )}

      <div className={styles.columns}>
        <section>
          <h2>{home.code.title}</h2>
          <ol className={`pixel ${styles.rules}`}>
            {home.code.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ol>
        </section>
        {tools.length > 0 && (
          <section id="tools">
            <h2>{home.tools.title}</h2>
            <ul className={styles.tools}>
              {tools.map(({ slug, metadata }) => (
                <li key={slug}>
                  <Link href={`/work/${slug}`}>
                    <span className="pixel">{metadata.tool}</span>
                    <span>{metadata.toolLine || metadata.subtitle}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <Mailchimp />
    </>
  );
}
