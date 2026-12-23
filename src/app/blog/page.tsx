import { Meta, Schema } from "@once-ui-system/core";
import { TagFilter } from "@/components/blog/TagFilter";
import { PageHead } from "@/components/PageHead";
import { PostRow } from "@/components/PostRow";
import { baseURL, blog, person } from "@/resources";
import { getWriteups } from "@/utils/posts";

export function generateMetadata() {
  return Meta.generate({
    title: blog.title,
    description: blog.description,
    baseURL,
    image: "/og/blog.png",
    path: blog.path,
  });
}

export default function Writeups() {
  return (
    <>
      <Schema
        as="blogPosting"
        baseURL={baseURL}
        title={blog.title}
        description={blog.description}
        path={blog.path}
        image="/og/blog.png"
        author={{
          name: person.name,
          url: `${baseURL}/blog`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <PageHead title={blog.title} intro={blog.intro} />
      <TagFilter
        items={getWriteups().map((post) => ({
          slug: post.slug,
          tags: [post.metadata.tag ?? []].flat(),
          row: <PostRow key={post.slug} post={post} section="/blog" />,
        }))}
      />
    </>
  );
}
