import { notFound } from "next/navigation";
import { CustomMDX, ScrollToHash } from "@/components";
import { Meta, Schema, Column, HeadingNav, Row } from "@once-ui-system/core";
import { Evidence } from "@/components/Evidence";
import { baseURL, about, blog, person } from "@/resources";
import {
  caseNumber,
  fileDate,
  firstTag,
  numberByPublishOrder,
  readingMinutes,
  shortTitle,
} from "@/utils/dossier";
import { getPosts } from "@/utils/utils";
import { Metadata } from "next";
import React from "react";
import { Posts } from "@/components/blog/Posts";
import { ShareSection } from "@/components/blog/ShareSection";
import { CaseHeader } from "@/components/CaseHeader";
import { SectionHead } from "@/components/SectionHead";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const posts = getPosts(["src", "app", "blog", "posts"]);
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

  const posts = getPosts(["src", "app", "blog", "posts"]);
  let post = posts.find((post) => post.slug === slugPath);

  if (!post) return {};

  return Meta.generate({
    title: post.metadata.title,
    description: post.metadata.summary,
    baseURL: baseURL,
    image: post.metadata.image || `/api/og/generate?title=${post.metadata.title}`,
    path: `${blog.path}/${post.slug}`,
  });
}

export default async function Blog({ params }: { params: Promise<{ slug: string | string[] }> }) {
  const routeParams = await params;
  const slugPath = Array.isArray(routeParams.slug)
    ? routeParams.slug.join("/")
    : routeParams.slug || "";

  let post = getPosts(["src", "app", "blog", "posts"]).find((post) => post.slug === slugPath);

  if (!post) {
    notFound();
  }

  const caseNo =
    numberByPublishOrder(getPosts(["src", "app", "blog", "posts"])).get(post.slug) ?? 0;

  return (
    <Row fillWidth>
      <Row maxWidth={12} m={{ hide: true }} />
      <Row fillWidth horizontal="center">
        <Column as="section" maxWidth="m" horizontal="center" gap="l" paddingTop="24">
          <Schema
            as="blogPosting"
            baseURL={baseURL}
            path={`${blog.path}/${post.slug}`}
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
            backHref={blog.path}
            backLabel={`All ${blog.label.toLowerCase()}`}
            fileLabel={`Case ${caseNumber(caseNo)}`}
            date={fileDate(post.metadata.publishedAt)}
            tag={firstTag(post.metadata.tag)}
            minutes={readingMinutes(post.content)}
            title={shortTitle(post.metadata.title)}
            subtitle={post.metadata.subtitle}
            stamp="Rooted"
          />
          {post.metadata.image && (
            <Evidence
              src={post.metadata.image}
              alt={post.metadata.title}
              caption={`Evidence photo — case ${caseNumber(caseNo)}`}
              numbered={false}
              priority
            />
          )}
          <Column as="article" maxWidth="s" className="dossier-article">
            <CustomMDX source={post.content} />
          </Column>

          <ShareSection title={post.metadata.title} url={`${baseURL}${blog.path}/${post.slug}`} />

          <Column fillWidth marginTop="40">
            <SectionHead
              index="→"
              kicker="Continue reading"
              title="Related cases"
              href={blog.path}
            />
            <Posts exclude={[post.slug]} range={[1, 3]} layout="index" />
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
