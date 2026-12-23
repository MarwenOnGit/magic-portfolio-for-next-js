import Link from "next/link";
import { compileMDX } from "next-mdx-remote/rsc";
import type React from "react";
import { CodeBlock } from "@/components/CodeBlock";
import { Evidence } from "@/components/Evidence";
import {
  type Heading as ContentsEntry,
  plainMarkdown,
  rehypeArticle,
  remarkTables,
} from "@/utils/mdxPlugins";

import {
  Accordion,
  AccordionGroup,
  Button,
  Card,
  Column,
  Feedback,
  Grid,
  Heading,
  Icon,
  Media,
  Row,
  SmartLink,
  Table,
  Text,
} from "@once-ui-system/core";

function CustomLink({ href = "", ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  if (href.startsWith("#")) return <a href={href} {...props} />;
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
}

// Fenced code arrives as <pre><code className="language-bash">…</code></pre>
function Pre({
  children,
}: {
  children?: React.ReactElement<{ className?: string; children?: string }>;
}) {
  const { className = "", children: code = "" } = children?.props ?? {};
  return (
    <CodeBlock
      code={String(code).replace(/\n$/, "")}
      language={className.replace("language-", "").toLowerCase()}
    />
  );
}

function OrderedList({ start = 1, children }: React.OlHTMLAttributes<HTMLOListElement>) {
  return (
    <ol start={start} style={{ counterReset: `step ${start - 1}` }}>
      {children}
    </ol>
  );
}

// Once UI components that can be used directly in an .mdx file
const onceUi = {
  Accordion,
  AccordionGroup,
  Button,
  Card,
  Column,
  Feedback,
  Grid,
  Heading,
  Icon,
  Media,
  Row,
  SmartLink,
  Table,
  Text,
};

const components = { a: CustomLink, img: Evidence, pre: Pre, ol: OrderedList, ...onceUi };

/** Turns a post into its article and the entries for its contents list. */
export async function renderPost(source: string) {
  const contents: ContentsEntry[] = [];
  const { content } = await compileMDX({
    source: plainMarkdown(source, Object.keys(onceUi)),
    components: components as never,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkTables],
        rehypePlugins: [[rehypeArticle, contents]],
      },
    },
  });
  return { content, contents };
}
