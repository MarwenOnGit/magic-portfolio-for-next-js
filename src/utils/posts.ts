import { difficulties, otherDifficulty } from "@/resources/theme.config";
import { getPosts } from "./utils";

export type Post = ReturnType<typeof getPosts>[number];

// Newest first; posts from the same day keep their file name order.
function byDate(posts: Post[]): Post[] {
  return posts.sort(
    (a, b) =>
      new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime(),
  );
}

export const getWriteups = () => byDate(getPosts(["src", "app", "blog", "posts"]));
export const getNotes = () => byDate(getPosts(["src", "app", "work", "projects"]));

/** "2026-08-24" -> "24 Aug 2026" */
export function shortDate(date?: string): string {
  if (!date) return "";
  const d = new Date(date.includes("T") ? date : `${date}T00:00:00`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function firstTag(tag?: string | string[]): string | undefined {
  return Array.isArray(tag) ? tag[0] : tag;
}

/** What a post's badge shows when it has no picture. A tool goes by its own name. */
export function letterOf({ metadata }: Post): string {
  return (metadata.tool ?? metadata.title).charAt(0).toUpperCase();
}

/** Minutes to read prose, ignoring fenced code (tool output isn't "read"). */
export function readingMinutes(mdx: string): number {
  const prose = mdx.replace(/```[\s\S]*?```/g, " ").replace(/<[^>]+>/g, " ");
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** What a writeup's label says, in which ink, and how big its drop is. */
export function slideOf({ metadata }: Post) {
  const text = metadata.difficulty ?? firstTag(metadata.tag) ?? "";
  // "hard" is fine too
  const known = Object.keys(difficulties).find((d) => d.toLowerCase() === text.toLowerCase());
  return known ? { label: known, ...difficulties[known] } : { label: text, ...otherDifficulty };
}
