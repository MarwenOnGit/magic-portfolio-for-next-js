import { Meta } from "@once-ui-system/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostPage } from "@/components/PostPage";
import { baseURL, blog } from "@/resources";
import { getWriteups, shortDate, slideOf } from "@/utils/posts";
import { shortTitle } from "@/utils/titles";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getWriteups().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getWriteups().find((post) => post.slug === slug);
  if (!post) return {};

  return Meta.generate({
    title: post.metadata.title,
    description: post.metadata.summary,
    baseURL,
    image: `/og${blog.path}/${slug}.png`,
    path: `${blog.path}/${slug}`,
  });
}

export default async function Writeup({ params }: Props) {
  const { slug } = await params;
  const posts = getWriteups();
  const post = posts.find((post) => post.slug === slug);
  if (!post) notFound();

  const { label, color, drop } = slideOf(post);
  const { os, rank, rooted, publishedAt, points, xp } = post.metadata;

  return (
    <PostPage
      post={post}
      section="/blog"
      title={shortTitle(post.metadata.title)}
      drop={drop}
      facts={[
        { label: post.metadata.difficulty ? "Difficulty" : "Platform", value: label, color },
        { label: "OS", value: os },
        { label: "Rank", value: rank ? `#${rank}` : "" },
        { label: "XP", value: String(xp ?? "") },
        { label: "Points", value: String(points ?? "") },
        { label: rooted ? "Rooted" : "Published", value: shortDate(rooted || publishedAt) },
      ]}
      more={{ title: "More slides", posts }}
    />
  );
}
