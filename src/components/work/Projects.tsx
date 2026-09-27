import { getPosts } from "@/utils/utils";
import { numberByPublishOrder, firstTag } from "@/utils/dossier";
import { ProjectCard } from "@/components";

interface ProjectsProps {
  range?: [number, number?];
  exclude?: string[];
  filterTag?: string;
}

export function Projects({ range, exclude, filterTag }: ProjectsProps) {
  let allProjects = getPosts(["src", "app", "work", "projects"]);

  const exhibitNumbers = numberByPublishOrder(allProjects);

  // Exclude by slug (exact match)
  if (exclude && exclude.length > 0) {
    allProjects = allProjects.filter((post) => !exclude.includes(post.slug));
  }

  const sortedProjects = allProjects.sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  let filtered = sortedProjects;
  if (filterTag) {
    filtered = filtered.filter((post) => {
      const tag = post.metadata.tag;
      return tag === filterTag || (Array.isArray(tag) && tag.includes(filterTag));
    });
  }

  const displayedProjects = range
    ? filtered.slice(range[0] - 1, range[1] ?? filtered.length)
    : filtered;

  return (
    <div style={{ width: "100%", marginBottom: "var(--static-space-40)" }}>
      {displayedProjects.map((post, index) => (
        <ProjectCard
          priority={index < 2}
          key={post.slug}
          href={`/work/${post.slug}`}
          images={post.metadata.images}
          title={post.metadata.title}
          description={post.metadata.summary}
          content={post.content}
          exhibitNo={exhibitNumbers.get(post.slug) ?? 0}
          publishedAt={post.metadata.publishedAt}
          tag={firstTag(post.metadata.tag)}
          link={post.metadata.link || ""}
        />
      ))}
    </div>
  );
}
