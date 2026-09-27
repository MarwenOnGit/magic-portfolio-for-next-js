import { notFound } from "next/navigation";
import { getPosts } from "@/utils/utils";
import { Meta, Schema, Column, HeadingNav, Row } from "@once-ui-system/core";
import { Evidence } from "@/components/Evidence";
import { baseURL, about, person, work } from "@/resources";
import {
  exhibitLetter,
  fileDate,
  firstTag,
  numberByPublishOrder,
  readingMinutes,
} from "@/utils/dossier";
import { CaseHeader } from "@/components/CaseHeader";
import { SectionHead } from "@/components/SectionHead";
import { ScrollToHash, CustomMDX } from "@/components";
import { Metadata } from "next";
import { Projects } from "@/components/work/Projects";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const posts = getPosts(["src", "app", "work", "projects"]);
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}): Promise<Metadata> {
  const routeParams = await params;
  const slugPath = Array.isArray(routeParams.slug)
    ? routeParams.slug.join("/")
    : routeParams.slug || "";

  const posts = getPosts(["src", "app", "work", "projects"]);
  let post = posts.find((post) => post.slug === slugPath);

  if (!post) return {};

  return Meta.generate({
    title: post.metadata.title,
    description: post.metadata.summary,
    baseURL: baseURL,
    image: post.metadata.image || `/api/og/generate?title=${post.metadata.title}`,
    path: `${work.path}/${post.slug}`,
  });
}

export default async function Project({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}) {
  const routeParams = await params;
  const slugPath = Array.isArray(routeParams.slug)
    ? routeParams.slug.join("/")
    : routeParams.slug || "";

  let post = getPosts(["src", "app", "work", "projects"]).find((post) => post.slug === slugPath);

  if (!post) {
    notFound();
  }

  const exhibitNo =
    numberByPublishOrder(getPosts(["src", "app", "work", "projects"])).get(post.slug) ?? 0;

  return (
    <Row fillWidth>
      <Row maxWidth={12} m={{ hide: true }} />
      <Row fillWidth horizontal="center">
        <Column as="section" maxWidth="m" horizontal="center" gap="l" paddingTop="24">
          <Schema
            as="blogPosting"
            baseURL={baseURL}
            path={`${work.path}/${post.slug}`}
            title={post.metadata.title}
            description={post.metadata.summary}
            datePublished={post.metadata.publishedAt}
            dateModified={post.metadata.publishedAt}
            image={
              post.metadata.image ||
              `/api/og/generate?title=${encodeURIComponent(post.metadata.title)}`
            }
            author={{
              name: person.name,
              url: `${baseURL}${about.path}`,
              image: `${baseURL}${person.avatar}`,
            }}
          />
          <CaseHeader
            backHref={work.path}
            backLabel={`All ${work.label.toLowerCase()}`}
            fileLabel={`Exhibit ${exhibitLetter(exhibitNo)}`}
            date={fileDate(post.metadata.publishedAt)}
            tag={firstTag(post.metadata.tag)}
            minutes={readingMinutes(post.content)}
            title={post.metadata.title}
            subtitle={post.metadata.subtitle}
            stamp="Filed"
            size="m"
          />
          {post.metadata.images.length > 0 && (
            <Evidence
              src={post.metadata.images[0]}
              alt={post.metadata.title}
              caption={`Exhibit ${exhibitLetter(exhibitNo)} — cover`}
              numbered={false}
              priority
            />
          )}
          <Column style={{ margin: "auto" }} as="article" maxWidth="s" className="dossier-article">
            <CustomMDX source={post.content} />
          </Column>
          <Column fillWidth marginTop="40">
            <SectionHead
              index="→"
              kicker="Also in evidence"
              title="Other exhibits"
              href={work.path}
            />
            <Projects exclude={[post.slug]} range={[1, 3]} />
          </Column>
          <ScrollToHash />
        </Column>
      </Row>
      <Column
        maxWidth={12}
        paddingLeft="40"
        fitHeight
        position="sticky"
        top="80"
        gap="16"
        m={{ hide: true }}
        style={{ maxHeight: "calc(100vh - 100px)", overflowY: "auto" }}
      >
        <span className="dossier-label">
          <span className="dossier-signal">§</span> Contents
        </span>
        <HeadingNav fitHeight header={false} className="dossier-toc" />
      </Column>
    </Row>
  );
}
