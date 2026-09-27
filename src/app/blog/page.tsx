import { Column, Meta, Schema } from "@once-ui-system/core";
import { SectionHead } from "@/components/SectionHead";
import { Posts } from "@/components/blog/Posts";
import { TagFilter } from "@/components/blog/TagFilter";
import { baseURL, blog, person } from "@/resources";
import { getPosts } from "@/utils/utils";

export async function generateMetadata() {
  return Meta.generate({
    title: blog.title,
    description: blog.description,
    baseURL: baseURL,
    image: `/api/og/generate?title=${encodeURIComponent(blog.title)}`,
    path: blog.path,
  });
}

export default async function Blog(props: {
  searchParams?: Promise<{ tag?: string }>;
}) {
  const searchParams = await props.searchParams;
  const filterTag = searchParams?.tag ?? null;

  const allPosts = getPosts(["src", "app", "blog", "posts"]);
  const allTags = [
    ...new Set(
      allPosts
        .map((p) =>
          Array.isArray(p.metadata.tag) ? p.metadata.tag : [p.metadata.tag],
        )
        .flat()
        .filter(Boolean),
    ),
  ] as string[];

  return (
    <Column maxWidth="l" paddingTop="32">
      <Schema
        as="blogPosting"
        baseURL={baseURL}
        title={blog.title}
        description={blog.description}
        path={blog.path}
        image={`/api/og/generate?title=${encodeURIComponent(blog.title)}`}
        author={{
          name: person.name,
          url: `${baseURL}/blog`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <SectionHead
        as="h1"
        index="01"
        kicker="Index of cases"
        title={blog.title}
        count={
          filterTag
            ? allPosts.filter((p) =>
                Array.isArray(p.metadata.tag)
                  ? p.metadata.tag.includes(filterTag)
                  : p.metadata.tag === filterTag,
              ).length
            : allPosts.length
        }
      />
      <Column fillWidth flex={1} gap="32">
        <TagFilter tags={allTags} activeTag={filterTag} />
        <Posts columns="3" thumbnail filterTag={filterTag ?? undefined} />
      </Column>
    </Column>
  );
}
