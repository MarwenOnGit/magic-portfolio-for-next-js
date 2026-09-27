import { Column, Schema, Meta } from "@once-ui-system/core";
import { home, about, blog, work, person, baseURL, routes, sameAs } from "@/resources";
import { Mailchimp } from "@/components";
import { Hero } from "@/components/home/Hero";
import { Closer } from "@/components/home/Closer";
import { SectionHead } from "@/components/SectionHead";
import { getPosts } from "@/utils/utils";
import { Projects } from "@/components/work/Projects";
import { Posts } from "@/components/blog/Posts";

export async function generateMetadata() {
  return Meta.generate({
    title: home.title,
    description: home.description,
    baseURL: baseURL,
    path: home.path,
    image: home.image,
  });
}

export default function Home() {
  const writeupCount = getPosts(["src", "app", "blog", "posts"]).length;
  const noteCount = getPosts(["src", "app", "work", "projects"]).length;

  return (
    <Column maxWidth="l" gap="104" paddingY="12" horizontal="center">
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        image={`/api/og/generate?title=${encodeURIComponent(home.title)}`}
        sameAs={Object.values(sameAs)}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Hero />
      {routes["/blog"] && (
        <Column fillWidth>
          <SectionHead
            index="01"
            kicker="Case files"
            title="Recent cases"
            count={writeupCount}
            href={blog.path}
          />
          <Posts range={[1, 5]} layout="index" />
        </Column>
      )}
      {routes["/work"] && (
        <Column fillWidth>
          <SectionHead
            index="02"
            kicker="Field notes"
            title="Exhibits"
            count={noteCount}
            href={work.path}
          />
          <Projects range={[1, 3]} />
        </Column>
      )}
      {routes["/about"] && <Closer />}
      <Mailchimp />
    </Column>
  );
}
