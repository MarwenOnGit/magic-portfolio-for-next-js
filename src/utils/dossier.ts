// Presentation helpers for the "dossier" look. They only change how existing
// frontmatter is displayed; nothing here touches post content.

/** 8 -> "08" */
export function caseNumber(n: number): string {
  return String(n).padStart(2, "0");
}

/** 1 -> "A", 26 -> "Z", 27 -> "AA" */
export function exhibitLetter(n: number): string {
  let s = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

/** "2026-08-24" -> "24 Aug 2026" */
export function fileDate(date?: string): string {
  if (!date) return "";
  const d = new Date(date.includes("T") ? date : `${date}T00:00:00`);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/** "Browsed Machine Writeup" -> "Browsed" */
export function shortTitle(title: string): string {
  return title.replace(/\s+(machine\s+)?write-?up$/i, "").trim() || title;
}

export function firstTag(tag?: string | string[]): string | undefined {
  return Array.isArray(tag) ? tag[0] : tag;
}

/**
 * Numbers posts by publish order across the whole collection (oldest is 1), so
 * a post keeps the same case number / exhibit letter on every page and filter.
 */
export function numberByPublishOrder(
  posts: { slug: string; metadata: { publishedAt: string } }[],
): Map<string, number> {
  return new Map(
    [...posts]
      .sort(
        (a, b) =>
          new Date(a.metadata.publishedAt).getTime() - new Date(b.metadata.publishedAt).getTime() ||
          a.slug.localeCompare(b.slug),
      )
      .map((post, i) => [post.slug, i + 1]),
  );
}

/** Minutes to read prose, ignoring fenced code (tool output isn't "read"). */
export function readingMinutes(mdx: string): number {
  const prose = mdx.replace(/```[\s\S]*?```/g, " ").replace(/<[^>]+>/g, " ");
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
