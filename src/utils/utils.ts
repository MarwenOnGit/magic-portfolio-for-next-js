import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { difficulties } from "@/resources/theme.config";

type Team = {
  name: string;
  role: string;
  avatar: string;
  linkedIn: string;
};

type Metadata = {
  title: string;
  subtitle?: string;
  publishedAt: string;
  summary: string;
  image?: string;
  images: string[];
  tag: string[];
  team: Team[];
  link?: string;
  /** path of the machine's or module's picture; pixelated for you */
  badge?: string;
  difficulty?: string;
  os?: string;
  /** how many people had solved it, you included */
  rank?: string;
  rooted?: string;
  points?: string;
  xp?: string;
  /** notes only: puts the tool in "Tools I built" on the home page */
  tool?: string;
  toolLine?: string;
};

// YAML turns 2048 into a number and 2026-10-24 into a date; the rest of the site expects text
function text(value: unknown): string | undefined {
  const typed = value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? "");
  return typed.trim() || undefined;
}

const list = (value: unknown): string[] => [value ?? []].flat().map(String);

const isDate = (date: string) => /^\d{4}-\d\d-\d\d/.test(date) && !Number.isNaN(Date.parse(date));

function readPost(file: string) {
  const slug = path.basename(file, ".mdx");
  const raw = fs.readFileSync(file, "utf-8").trimStart();
  // the {} turns off a cache that hides a mistake the second time a file is read
  const { data, content } = matter(raw, {});
  const levels = Object.keys(difficulties);
  const difficulty = text(data.difficulty);

  const metadata: Metadata = {
    title: text(data.title) ?? "",
    subtitle: text(data.subtitle),
    publishedAt: text(data.publishedAt) ?? "",
    summary: text(data.summary) ?? "",
    image: text(data.image),
    images: list(data.images),
    tag: list(data.tag),
    team: data.team || [],
    link: text(data.link),
    badge: text(data.badge),
    difficulty: levels.find((level) => level.toLowerCase() === difficulty?.toLowerCase()),
    os: text(data.os),
    rank: text(data.rank)?.replace(/^#/, ""),
    rooted: text(data.rooted),
    points: text(data.points),
    xp: text(data.xp),
    tool: text(data.tool),
    toolLine: text(data.toolLine),
  };

  const { title, publishedAt, rooted } = metadata;
  const problems = [
    !title && "title is missing",
    !isDate(publishedAt) && `publishedAt is "${publishedAt}", it has to look like "2026-12-31"`,
    rooted && !isDate(rooted) && `rooted is "${rooted}", it has to look like "2026-12-31"`,
    difficulty &&
      !metadata.difficulty &&
      `difficulty is "${difficulty}", it has to be one of ${levels.join(", ")} (add others in src/resources/theme.config.ts)`,
    ...Object.keys(data).map(
      (line) =>
        !(line in metadata) &&
        `"${line}" is not a line the site knows, only ${Object.keys(metadata).join(", ")}`,
    ),
    encodeURIComponent(slug) !== slug &&
      "the file name becomes the address of the page, so use only letters, digits and dashes",
  ].filter(Boolean);
  if (problems.length > 0) throw new Error(problems.join("\n  "));

  // empty lines instead of the top part, so line numbers in messages match the file
  const top = raw.slice(0, raw.length - content.length).replace(/.+/g, "");
  return { metadata, slug, content: top + content };
}

/**
 * All posts in a folder. A mistake in the lines at the top of one stops the build with a message
 * that names it, so the live site stays as it is until that post is fixed.
 */
export function getPosts(customPath: string[]) {
  const folder = path.join(process.cwd(), ...customPath);
  const posts: ReturnType<typeof readPost>[] = [];
  const problems: string[] = [];

  for (const file of fs.readdirSync(folder)) {
    if (!file.endsWith(".mdx")) continue;
    try {
      posts.push(readPost(path.join(folder, file)));
    } catch (error) {
      const { name, message } = error as Error;
      const quotes = "Text with a : # \" or \\ in it needs 'single quotes' around it.";
      problems.push(`${customPath.join("/")}/${file}`, `  ${message}`);
      if (name === "YAMLException") problems.push(`  ${quotes}`);
    }
  }

  if (problems.length > 0) throw new Error(`Please fix this first:\n${problems.join("\n")}\n`);
  return posts;
}
