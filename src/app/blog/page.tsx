import { Column, Heading, Meta, Schema } from "@once-ui-system/core";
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
    <Column maxWidth="m" paddingTop="24">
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
      <Heading marginBottom="l" variant="heading-strong-xl" marginLeft="24">
        {blog.title}
      </Heading>
      <Column fillWidth flex={1} gap="32">
        <TagFilter tags={allTags} activeTag={filterTag} />
        <Posts columns="2" thumbnail direction="column" filterTag={filterTag ?? undefined} />
      </Column>
    </Column>
  );
}
