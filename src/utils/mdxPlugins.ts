// Small fixes applied to every post while it is turned into HTML, so posts can be
// written in plain Markdown and still come out right. Checked by scripts/check.mts.
import { fromMarkdown } from "mdast-util-from-markdown";
import { slugify as transliterate } from "transliteration";

type Node = {
  type: string;
  /** elements made from Markdown */
  tagName?: string;
  /** tags typed by hand in the .mdx file */
  name?: string | null;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
  align?: (string | null)[] | null;
  position?: { start: { offset?: number }; end: { offset?: number } };
};

export type Heading = { id: string; label: string; sub: boolean };

function walk(node: Node, visit: (node: Node, parent: Node, index: number) => void) {
  node.children?.forEach((child, i) => {
    walk(child, visit);
    visit(child, node, i);
  });
}

const textOf = (node: Node): string => node.value ?? node.children?.map(textOf).join("") ?? "";
const text = (value: string): Node => ({ type: "text", value });

function slugify(str: string): string {
  return transliterate(str.replace(/&/g, " and "), { lowercase: true, separator: "-" }).replace(
    /--+/g,
    "-",
  );
}

// Tags for what Markdown has no sign for. With anything else inside they are text:
// <details open ontoggle=...> is a payload, not a layout.
const layoutTag =
  /^<\/?(aside|br|code|details|kbd|strong|sub|summary|sup|table|tbody|td|tfoot|th|thead|tr)( (col|row)[sS]pan="\d+")*\s*\/?>$/;
const inlineTag = /^(code|kbd|strong|sub|sup)$/;
// some only count inside another one
const outer: Record<string, string> = {
  summary: "details",
  thead: "table",
  tbody: "table",
  tfoot: "table",
  tr: "table",
  th: "tr",
  td: "tr",
};
const picture = /(!\[[^\]\n]*\]\()([^<>"\n]*?\.(?:png|jpe?g|gif|webp|avif|svg))\)/;
const comment = /(?<!\\)(?:<!--[\s\S]*?-->|\{\/\*[\s\S]*?\*\/\})/;
const pictureOrComment = new RegExp(`${picture.source}|${comment.source}`, "gi");
// what to escape: a sign, or a line that MDX would run. Code and signs that are escaped already
// only match so that they are skipped.
const signs = /[<{]|\](?=\()|^(?:ex|im)port\b|\\[\s\S]|(?<!`)(`+)(?!`)[^`]+\1(?!`)/gm;

const parse = (source: string): Node =>
  fromMarkdown(source, { extensions: [{ disable: { null: ["codeIndented", "htmlFlow"] } }] });
const rangeOf = ({ position }: Node): [from: number, to: number] => [
  position?.start.offset ?? 0,
  position?.end.offset ?? 0,
];
const escape = (value: string) => value.replace(/[!-/:-@[-`{-~]/g, "\\$&");

/** Takes the comments out, and makes "![](/my shot.png)" work: Markdown wants < > around spaces. */
function tidy(source: string): string {
  const code: [from: number, to: number][] = [];
  walk(parse(source), (node) => {
    if (node.type === "code" || node.type === "inlineCode") code.push(rangeOf(node));
  });
  const inCode = (at: number) => code.some(([from, to]) => from <= at && at < to);

  return source.replace(pictureOrComment, (match, start, path, at) => {
    if (inCode(at) || inCode(at + match.length - 1)) return match;
    if (path) return path.includes(" ") ? `${start}<${path}>)` : match;
    return match.replace(/.+/g, ""); // only its line breaks stay, so line numbers stay right
  });
}

/**
 * Posts are about hacking, so their text is full of <target-ip>, {{7*7}} and <script>. MDX would
 * run those or refuse the whole post. This escapes them, so they show up as typed. Code, the
 * tags above and `components` keep their meaning.
 */
export function plainMarkdown(source: string, components: string[]): string {
  const post = tidy(source);
  const edits: [from: number, to: number, value: string][] = [];
  const breaks: typeof edits = [];
  const open: { name: string; node: Node; parent: Node }[] = [];
  const isAutolink = (node: Node) => node.type === "link" && post[rangeOf(node)[0]] === "<";
  const asTyped = (node: Node) => {
    const [from, to] = rangeOf(node);
    edits.push([from, to, escape(post.slice(from, to))]);
  };
  const ownLines = (first: Node, last: Node) => {
    const before = ([from]: [number, number]) =>
      post.slice(post.lastIndexOf("\n", from - 1) + 1, from);
    // in a list or quote, the new lines have to stay in there
    const [marks] = before(rangeOf(first)).match(/^([\s>]|[-*+]\s|\d+[.)]\s)*/) ?? [""];
    const newLine = `\n${marks.replace(/[^>]/g, " ")}`;

    for (const [from, to] of [rangeOf(first), rangeOf(last)]) {
      if (/[^\s>]/.test(before([from, to]))) breaks.push([from, from, newLine]);
      if (/^.*\S/.test(post.slice(to))) breaks.push([to, to, newLine]);
    }
  };

  walk(parse(post), (node, parent) => {
    const [from, to] = rangeOf(node);
    const typed = post.slice(from, to);

    if (node.type === "html") {
      const name = typed.match(/^<\/?(\w+)/)?.[1] ?? "";
      const isLayout = layoutTag.test(typed) || components.includes(name);
      if (!isLayout || (outer[name] && !open.some((tag) => tag.name === outer[name]))) {
        asTyped(node);
      } else if (name === "br") {
        edits.push([from, to, "<br />"]);
      } else if (typed.startsWith("</")) {
        // a tag without its other half is text, too
        const start = open.findLastIndex((tag) => tag.name === name);
        const [first, ...unclosed] = start < 0 ? [] : open.splice(start);
        for (const tag of unclosed) asTyped(tag.node);
        if (!first) {
          asTyped(node);
        } else if (
          first.parent !== parent ||
          (!inlineTag.test(name) && post.slice(rangeOf(first.node)[1], from).includes("\n"))
        ) {
          // around several lines, MDX wants both on lines of their own
          ownLines(first.node, node);
        }
      } else if (!typed.endsWith("/>")) {
        open.push({ name, node, parent });
      }
    } else if (isAutolink(node)) {
      const url = escape(typed.slice(1, -1));
      if (/^<https?:/.test(typed)) edits.push([from, to, `[${url}](<${url}>)`]);
      else asTyped(node); // <user@host>
    } else if (node.type === "inlineCode") {
      // on a line of its own, a < or { would count even in here
      edits.push([from, to, typed.replace(/\s*\n[\s>]*/g, " ")]);
    } else if ((node.type === "text" && !isAutolink(parent)) || node.type === "image") {
      const words = node.type === "image" ? typed.slice(0, typed.lastIndexOf("](")) : typed;
      for (const { 0: sign, index } of words.matchAll(signs)) {
        const at = from + index;
        if (sign.length === 1) edits.push([at, at, "\\"]);
        else if (sign.endsWith("port") && /[\n>]/.test(post[at - 1] ?? "\n")) {
          edits.push([at, at + 1, `&#${sign.charCodeAt(0)};`]);
        }
      }
    }
  });
  for (const { node } of open) asTyped(node);

  // from the end to the start, so the positions stay right
  return [...edits, ...breaks]
    .sort((a, b) => b[0] - a[0] || b[1] - a[1])
    .reduce((text, [from, to, value]) => text.slice(0, from) + value + text.slice(to), post);
}

/**
 * Pipe tables: `| a | b |` over `| --- | --- |`. MDX has no tables of its own and
 * would print the pipes.
 * shortcut: tables only, install remark-gfm for task lists, footnotes or ~~strikethrough~~
 */
export function remarkTables() {
  return (tree: Node) =>
    walk(tree, (node, parent, index) => {
      if (node.type !== "paragraph") return;

      // rows > cells > whatever Markdown is in the cell
      const rows: Node[][][] = [[[]]];
      for (const child of node.children ?? []) {
        for (const part of child.type === "text" ? (child.value ?? "").split(/([|\n])/) : [child]) {
          const row = rows[rows.length - 1];
          if (part === "\n") rows.push([[]]);
          else if (part === "|") row.push([]);
          else if (part) row[row.length - 1].push(typeof part === "string" ? text(part) : part);
        }
      }

      const isRuler = (row: Node[][]) => {
        const cells = trimRow(row).map((cell) => cell.map(textOf).join("").trim());
        return row.length > 1 && cells.length > 0 && cells.every((cell) => /^:?-+:?$/.test(cell));
      };
      const ruler = rows.findIndex(isRuler);
      if (ruler < 1) return;

      const align = trimRow(rows[ruler]).map((cell) => {
        const dashes = cell.map(textOf).join("").trim();
        const [left, right] = [dashes.startsWith(":"), dashes.endsWith(":")];
        return left && right ? "center" : right ? "right" : left ? "left" : null;
      });
      const lines = [rows[ruler - 1], ...rows.slice(ruler + 1)].map(trimRow);
      while (align.length < Math.max(...lines.map((row) => row.length))) align.push(null);
      const table: Node = {
        type: "table",
        align,
        children: lines.map((row) => ({
          type: "tableRow",
          children: align.map((_, i) => ({ type: "tableCell", children: trimCell(row[i] ?? []) })),
        })),
      };

      // a line of text right above the table stays a paragraph
      const before = rows
        .slice(0, ruler - 1)
        .flatMap((row) => [
          ...row.flatMap((cell, i) => (i ? [text("|"), ...cell] : cell)),
          text("\n"),
        ]);
      const replacement = before.length
        ? [{ type: "paragraph", children: before.slice(0, -1) }, table]
        : [table];
      parent.children?.splice(index, 1, ...replacement);
    });
}

const isBlank = (cell?: Node[]) => !cell?.some((node) => textOf(node).trim());

/** The outer pipes leave an empty cell at both ends. */
function trimRow(row: Node[][]): Node[][] {
  const from = isBlank(row[0]) ? 1 : 0;
  const to = row.length > 1 && isBlank(row[row.length - 1]) ? -1 : undefined;
  return row.slice(from, to);
}

function trimCell(cell: Node[]): Node[] {
  return cell
    .map((node, i) => {
      if (node.type !== "text") return node;
      let value = node.value ?? "";
      if (i === 0) value = value.trimStart();
      if (i === cell.length - 1) value = value.trimEnd();
      return text(value);
    })
    .filter((node) => node.value !== "");
}

/**
 * Headings, tables and pictures.
 * - Tags are nested the way browsers do it: React builds the whole page again if they aren't.
 * - The page title is the h1, so a post's headings start at h2 whatever it used.
 * - Every heading gets a unique id and a # link, and is collected for the contents list.
 * - A heading that is really one long command becomes a code block.
 */
export function rehypeArticle(contents: Heading[]) {
  // these end a <p> as soon as the browser sees them; a picture is shown in a <figure>
  const holdsBlock = (node: Node): boolean =>
    !!node.children?.some(
      (child) =>
        /^(aside|details|img|table)$/.test(child.tagName ?? child.name ?? "") || holdsBlock(child),
    );

  return (tree: Node) => {
    const headings: Node[] = [];

    walk(tree, (node, parent, index) => {
      const only = node.children?.length === 1 ? node.children[0] : undefined;

      if (/^h[1-6]$/.test(node.tagName ?? "")) {
        if (only?.tagName === "code" && textOf(only).length > 40) {
          node.tagName = "pre";
          only.properties = { className: ["language-bash"] };
        } else {
          headings.push(node);
        }
      }

      if (node.tagName === "p" && holdsBlock(node)) {
        node.tagName = "div";
        node.properties = { className: ["pictures"] };
      }

      if (node.name === "table") {
        const parts: Node[] = [];
        for (const child of node.children ?? []) {
          const last = parts[parts.length - 1];
          if (child.name !== "tr") parts.push(child);
          else if (last?.tagName === "tbody") last.children?.push(child);
          else parts.push({ type: "element", tagName: "tbody", properties: {}, children: [child] });
        }
        node.children = parts;
      }

      // <summary> only works directly in <details>, not in the paragraph with the text below it
      if (node.name === "details") {
        node.children = node.children?.flatMap((child) => {
          const parts = (child.tagName && child.children) || [];
          const at = parts.findIndex((part) => part.name === "summary");
          return at < 0 ? child : [...parts.splice(at, 1), child];
        });
      }

      // wide tables scroll on their own instead of stretching the page
      if ((node.tagName ?? node.name) === "table" && parent.children) {
        parent.children[index] = {
          type: "element",
          tagName: "div",
          properties: { className: ["table"], tabIndex: 0, role: "region", ariaLabel: "Table" },
          children: [node],
        };
      }
    });

    const levels = [...new Set(headings.map((h) => h.tagName as string))].sort();
    const used = new Map<string, number>();
    const all = headings.map((node) => {
      const depth = Math.min(levels.indexOf(node.tagName as string) + 2, 6);
      const label = textOf(node).trim();
      const slug = slugify(label) || "section";
      const count = (used.get(slug) ?? 0) + 1;
      used.set(slug, count);
      const id = count > 1 ? `${slug}-${count}` : slug;

      node.tagName = `h${depth}`;
      node.properties = { ...node.properties, id };
      node.children?.push(text(" "), {
        type: "element",
        tagName: "a",
        properties: { href: `#${id}`, className: ["anchor"], ariaLabel: "Link to this section" },
        children: [text("#")],
      });
      return { id, label, depth };
    });

    // the second level joins in while the list still fits next to the text
    const top = all.filter((h) => h.label && h.depth === 2);
    const topTwo = all.filter((h) => h.label && h.depth <= 3);
    for (const { id, label, depth } of topTwo.length <= 24 ? topTwo : top) {
      contents.push({ id, label, sub: depth > 2 });
    }
  };
}
