import { Meta } from "@once-ui-system/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostPage } from "@/components/PostPage";
import { baseURL, work } from "@/resources";
import { firstTag, getNotes, readingMinutes, shortDate } from "@/utils/posts";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getNotes().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getNotes().find((post) => post.slug === slug);
  if (!post) return {};

  return Meta.generate({
    title: post.metadata.title,
    description: post.metadata.summary,
    baseURL,
    image: `/og${work.path}/${slug}.png`,
    path: `${work.path}/${slug}`,
  });
}

export default async function Note({ params }: Props) {
  const { slug } = await params;
  const posts = getNotes();
  const post = posts.find((post) => post.slug === slug);
  if (!post) notFound();

  const { metadata, content } = post;
  const cover = metadata.images[0] || metadata.image;

  return (
    <PostPage
      post={post}
      section="/work"
      title={metadata.title}
      facts={[
        { label: "Topic", value: firstTag(metadata.tag) },
        { label: "Published", value: shortDate(metadata.publishedAt) },
        { label: "Reading time", value: `${readingMinutes(content)} min` },
      ]}
      // some notes already show their cover further down
      cover={cover && !content.includes(cover) ? cover : undefined}
      more={{ title: "More notes", posts }}
    />
  );
}
