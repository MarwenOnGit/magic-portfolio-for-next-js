import { Meta, Schema } from "@once-ui-system/core";
import { PageHead } from "@/components/PageHead";
import { PostList } from "@/components/PostList";
import { PostRow } from "@/components/PostRow";
import { about, baseURL, person, work } from "@/resources";
import { getNotes } from "@/utils/posts";

export function generateMetadata() {
  return Meta.generate({
    title: work.title,
    description: work.description,
    baseURL,
    image: "/og/work.png",
    path: work.path,
  });
}

export default function Notes() {
  return (
    <>
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={work.path}
        title={work.title}
        description={work.description}
        image="/og/work.png"
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <PageHead title={work.label} intro={work.intro} />
      <PostList>
        {getNotes().map((post) => (
          <PostRow key={post.slug} post={post} section="/work" />
        ))}
      </PostList>
    </>
  );
}
