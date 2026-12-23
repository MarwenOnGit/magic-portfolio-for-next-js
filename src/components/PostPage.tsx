import { Schema } from "@once-ui-system/core";
import { ScrollToHash } from "@/components";
import { ShareSection } from "@/components/blog/ShareSection";
import { about, baseURL, person } from "@/resources";
import { letterOf, type Post } from "@/utils/posts";
import article from "./Article.module.scss";
import { Contents } from "./Contents";
import { Evidence } from "./Evidence";
import { renderPost } from "./mdx";
import { PostList } from "./PostList";
import styles from "./PostPage.module.scss";
import { PostRow, type Section } from "./PostRow";
import { BigSlide, type Fact } from "./slides/BigSlide";

interface PostPageProps {
  post: Post;
  section: Section;
  title: string;
  facts: Fact[];
  /** size of the blood pool in the header; notes have none */
  drop?: number;
  /** picture to open the article with */
  cover?: string;
  more: { title: string; posts: Post[] };
}

// One writeup or note: the slide on top, the text, and what to read next.
export async function PostPage({ post, section, title, facts, drop, cover, more }: PostPageProps) {
  const { metadata, slug } = post;
  const path = `${section}/${slug}`;
  const { content, contents } = await renderPost(post.content);

  return (
    <>
      <Schema
        as="blogPosting"
        baseURL={baseURL}
        path={path}
        title={metadata.title}
        description={metadata.summary}
        datePublished={metadata.publishedAt}
        dateModified={metadata.publishedAt}
        image={`/og${path}.png`}
        author={{
          name: person.name,
          url: `${baseURL}${about.path}`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <BigSlide
        title={title}
        facts={facts}
        badge={metadata.badge}
        letter={letterOf(post)}
        drop={drop}
      />
      <div className={article.read}>
        <Contents entries={contents} />
        <div>
          <article className={article.article}>
            {cover && <Evidence src={cover} priority />}
            {content}
          </article>
          <ShareSection title={metadata.title} url={`${baseURL}${path}`} />
        </div>
      </div>
      <section className={styles.more}>
        <h2>{more.title}</h2>
        <PostList>
          {more.posts
            .filter((other) => other.slug !== slug)
            .slice(0, 4)
            .map((other) => (
              <PostRow key={other.slug} post={other} section={section} />
            ))}
        </PostList>
      </section>
      <ScrollToHash />
    </>
  );
}
