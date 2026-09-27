import { getPosts } from "@/utils/utils";
import { Grid } from "@once-ui-system/core";
import Post from "./Post";
import { CaseRow } from "./CaseRow";
import { numberByPublishOrder } from "@/utils/dossier";

interface PostsProps {
  range?: [number] | [number, number];
  columns?: "1" | "2" | "3";
  thumbnail?: boolean;
  layout?: "grid" | "index";
  exclude?: string[];
  filterTag?: string;
}

export function Posts({
  range,
  columns = "1",
  thumbnail = false,
  exclude = [],
  layout = "grid",
  filterTag,
}: PostsProps) {
  let allBlogs = getPosts(["src", "app", "blog", "posts"]);

  const caseNumbers = numberByPublishOrder(allBlogs);

  // Exclude by slug (exact match)
  if (exclude.length) {
    allBlogs = allBlogs.filter((post) => !exclude.includes(post.slug));
  }

  const sortedBlogs = allBlogs.sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  let filtered = sortedBlogs;
  if (filterTag) {
    filtered = filtered.filter((post) => {
      const tag = post.metadata.tag;
      return tag === filterTag || (Array.isArray(tag) && tag.includes(filterTag));
    });
  }

  const displayedBlogs = range
    ? filtered.slice(range[0] - 1, range.length === 2 ? range[1] : filtered.length)
    : filtered;

  if (displayedBlogs.length === 0) return null;

  if (layout === "index") {
    return (
      <div style={{ width: "100%", borderTop: "1px solid var(--rule)" }}>
        {displayedBlogs.map((post) => (
          <CaseRow key={post.slug} post={post} caseNo={caseNumbers.get(post.slug) ?? 0} />
        ))}
      </div>
    );
  }

  return (
    <Grid columns={columns} s={{ columns: 1 }} fillWidth marginBottom="40" gap="32">
      {displayedBlogs.map((post) => (
        <Post
          key={post.slug}
          post={post}
          caseNo={caseNumbers.get(post.slug) ?? 0}
          thumbnail={thumbnail}
        />
      ))}
    </Grid>
  );
}
